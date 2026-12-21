// Builds the page that app.ts works with. Must load before app.js.
// Plain DOM JSX (no React): each tag becomes a call to h() below.
declare namespace JSX {
  type Element = Node;
  type IntrinsicElements = {
    [K in keyof HTMLElementTagNameMap | keyof SVGElementTagNameMap]: Record<string, string | boolean>;
  };
}

(() => {
  const Fragment = "#fragment";
  const SVG_TAGS = ["svg", "path", "circle", "rect", "line", "g", "text"];

  function h(tag: string, attrs: Record<string, string | boolean> | null, ...children: (Node | string)[]): Node {
    if (tag === Fragment) {
      const fragment = document.createDocumentFragment();
      fragment.append(...children);
      return fragment;
    }
    const el = SVG_TAGS.indexOf(tag) >= 0
      ? document.createElementNS("http://www.w3.org/2000/svg", tag)
      : document.createElement(tag);
    for (const name in attrs) {
      const value = attrs[name];
      if (value !== false) el.setAttribute(name, value === true ? "" : value);
    }
    el.append(...children);
    return el;
  }

  document.head.append(<style>{STYLES}</style>);

  document.body.prepend(
    <>
      <div class="auth" id="auth">
        <img class="auth-logo" src="icon-192.png?v=2" alt="" />
        <h1>Expenium</h1>
        <p class="sub" id="authSub" style="margin:4px 0 16px">Loading…</p>
        <div class="card" id="authCard" hidden>
          <h2 id="authTitle">Log in</h2>
          <p class="sub" id="authHint"></p>
          <form id="authForm" novalidate>
            <div class="field"><label for="aUser">Username</label><input id="aUser" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" /></div>
            <div class="field" id="fPass"><label for="aPass">Password</label><input id="aPass" type="password" autocomplete="current-password" /></div>
            <p class="err" id="aErr"></p>
            <div class="btns"><button class="btn primary" id="aSubmit" type="submit">Log in</button></div>
          </form>
          <div class="btns" style="justify-content:center;flex-wrap:wrap;margin-top:12px"><button class="btn small" id="aSwitch" type="button">Create an account</button></div>
        </div>
      </div>
      <div class="app">
        <div class="brand"><img src="icon-192.png?v=2" alt="" /><span>Expenium</span></div>
        <header class="bar">
          <div class="ttl"><button class="icon" id="menuBtn" type="button" aria-label="Open account menu" aria-expanded="false" aria-controls="drawer"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><h1 id="pageTitle">Today</h1></div>
          <div class="tools">
            <select id="currency" class="cur" aria-label="Currency"></select>
            <button class="btn small" id="themeBtn" type="button" aria-label="Change colour theme">Theme: Auto</button>
          </div>
        </header>

        <main>
          <section class="view" id="vhome">
            <p class="greet" id="greet"></p>
            <div class="card hero">
              <div class="lbl">Spent today</div>
              <div class="amt" id="todayAmt"></div>
              <div class="meta" id="todayMeta"></div>
              <div id="homeBud"></div>
            </div>
            <section class="card" id="formCard" aria-labelledby="formTitle">
              <h2 id="formTitle">Add expense</h2>
              <form id="form" novalidate>
                <div class="field"><label for="name">Name</label><input id="name" maxlength="60" autocomplete="off" placeholder="For example, Groceries" /><p class="err" id="nameErr"></p></div>
                <div class="row">
                  <div class="field"><label for="amount">Amount</label><input id="amount" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" /><p class="err" id="amountErr"></p></div>
                  <div class="field"><label for="date">Date</label><input id="date" type="date" /><p class="err" id="dateErr"></p></div>
                </div>
                <div class="field"><label for="category">Category</label><select id="category"></select></div>
                <div class="field"><label for="pay">Mode of payment</label><select id="pay"></select></div>
                <div class="btns"><button class="btn primary" id="submitBtn" type="submit">Add expense</button><button class="btn" id="cancelBtn" type="button" hidden>Cancel</button></div>
              </form>
            </section>
            <section class="card" aria-labelledby="tlTitle">
              <div class="hd"><h2 id="tlTitle">Today’s expenses</h2><span id="todayCount"></span></div>
              <ul class="list" id="todayList"></ul>
              <div class="empty" id="todayEmpty" hidden></div>
            </section>
          </section>

          <section class="view" id="vins" hidden>
            <div class="stats" id="stats"></div>
            <section class="card" aria-labelledby="trTitle">
              <div class="hd"><h2 id="trTitle">Spending trend</h2>
                <div class="seg" role="group" aria-label="Period" id="perSeg"><button type="button" data-p="day" aria-pressed="true">Daily</button><button type="button" data-p="week" aria-pressed="false">Weekly</button><button type="button" data-p="month" aria-pressed="false">Monthly</button></div>
              </div>
              <div id="chart"></div>
            </section>
            <section class="card"><h2>By category</h2><p class="sub" id="pieSub"></p><div id="pie"></div></section>
            <section class="card"><h2>By payment mode</h2><p class="sub" id="paySub"></p><ul class="bk" id="payBars"></ul></section>
            <section class="card"><h2>Totals by period</h2><ul class="list" id="plist"></ul><div class="empty" id="plEmpty" hidden></div></section>
          </section>

          <section class="view" id="vbud" hidden>
            <section class="card" aria-labelledby="budTitle">
              <h2 id="budTitle">Budgets</h2>
              <div class="row">
                <div class="field"><label for="bWeek">Weekly budget</label><input id="bWeek" type="number" inputmode="decimal" min="0" step="0.01" placeholder="No limit" /></div>
                <div class="field"><label for="bMonth">Monthly budget</label><input id="bMonth" type="number" inputmode="decimal" min="0" step="0.01" placeholder="No limit" /></div>
              </div>
              <p class="err" id="bErr"></p>
              <div class="btns"><button class="btn primary" id="bSave" type="button">Save budgets</button></div>
              <div id="bars"></div>
            </section>

            <section class="card" id="recCard" aria-labelledby="recTitle">
              <div class="hd"><h2 id="recTitle">Recurring expenses</h2><span id="recSum"></span></div>
              <form id="recForm" novalidate style="margin-bottom:16px">
                <div class="field"><label for="rName">Name</label><input id="rName" maxlength="60" autocomplete="off" placeholder="For example, Rent or Gym" /><p class="err" id="rNameErr"></p></div>
                <div class="row">
                  <div class="field"><label for="rAmount">Amount</label><input id="rAmount" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" /><p class="err" id="rAmountErr"></p></div>
                  <div class="field"><label for="rPeriod">Period</label><select id="rPeriod"><option value="Weekly">Weekly</option><option value="Monthly" selected>Monthly</option><option value="Yearly">Yearly</option></select></div>
                </div>
                <div class="field"><label for="rEvery" id="rEveryLbl">Billing frequency (months)</label><input id="rEvery" type="number" inputmode="numeric" min="1" max="120" step="1" value="1" /><p class="err" id="rEveryErr"></p></div>
                <div class="row">
                  <div class="field"><label for="rCat">Category</label><select id="rCat"></select></div>
                  <div class="field"><label for="rPay">Mode of payment</label><select id="rPay"></select></div>
                </div>
                <div class="field"><label for="rPaid">Payment status</label><select id="rPaid"><option value="false">Unpaid</option><option value="true">Paid</option></select></div>
                <div class="btns"><button class="btn primary" id="rSubmitBtn" type="submit">Add recurring expense</button><button class="btn" id="rCancelBtn" type="button" hidden>Cancel</button></div>
              </form>
              <ul class="list" id="recList"></ul>
              <div class="empty" id="recEmpty" hidden></div>
            </section>

            <section class="card" aria-labelledby="hiTitle">
              <div class="hd"><h2 id="hiTitle">History</h2><button class="btn small" id="exportBtn" type="button">Export to Excel</button></div>
              <div class="filters">
                <div class="w"><label for="fSort">Sort by</label><select id="fSort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="high">Highest amount</option><option value="low">Lowest amount</option><option value="cat">Category (A to Z)</option></select></div>
                <div><label for="fCat">Category</label><select id="fCat"></select></div>
                <div><label for="fPay">Payment mode</label><select id="fPay"></select></div>
                <div><label for="fFrom">From</label><input id="fFrom" type="date" /></div>
                <div><label for="fTo">To</label><input id="fTo" type="date" /></div>
                <button class="btn w" id="clearBtn" type="button">Clear filters</button>
              </div>
              <p class="sub" id="histSum" style="margin:12px 0"></p>
              <ul class="list" id="histList"></ul>
              <div class="empty" id="histEmpty" hidden></div>
            </section>
          </section>
        </main>
      </div>

      <nav class="nav" aria-label="Main">
        <div role="tablist">
          <button id="nhome" role="tab" aria-selected="true" type="button"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5"/></svg>Home</button>
          <button id="nins" role="tab" aria-selected="false" type="button"><svg viewBox="0 0 24 24"><path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/></svg>Insights</button>
          <button id="nbud" role="tab" aria-selected="false" type="button"><svg viewBox="0 0 24 24"><path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2.5-3.5h11M16 14h2"/></svg>Budget</button>
        </div>
      </nav>
      <div class="scrim" id="scrim" hidden></div>
      <aside class="drawer" id="drawer" aria-label="Account" aria-hidden="true">
        <div class="dh"><span class="avatar" id="avatar">?</span><div><div class="meta">Signed in as</div><div class="uname" id="acctEmail"></div></div></div>
        <button class="btn" id="logoutBtn" type="button">Log out</button>
      </aside>
      <div class="modal" id="catModal" role="dialog" aria-modal="true" aria-labelledby="cmTitle" hidden>
        <form class="card" id="cmForm" novalidate>
          <h2 id="cmTitle">New category</h2>
          <div class="field"><label for="cmName">Category name</label><input id="cmName" maxlength="24" autocomplete="off" placeholder="For example, Pets" /><p class="err" id="cmErr"></p></div>
          <div class="btns"><button class="btn primary" type="submit">Add category</button><button class="btn" id="cmCancel" type="button">Cancel</button></div>
        </form>
      </div>
      <div class="toast" id="toast" role="status" hidden></div>

    </>
  );

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
