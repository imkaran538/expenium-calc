// Voice quick add for Expenium. Load after app.js.
(function () {
  // Whisper runs inside the browser, so no server or tunnel is needed
  var LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5";
  var model = null;

  async function transcribe(blob) {
    if (!model) {
      model = import(LIB).then(function (t) {
        return t.pipeline("automatic-speech-recognition", "Xenova/whisper-base.en", { dtype: "q8" });
      }).catch(function (e) { model = null; throw e; });
    }
    var run = await model;
    var ctx = new AudioContext({ sampleRate: 16000 });
    try {
      var audio = await ctx.decodeAudioData(await blob.arrayBuffer());
      return (await run(audio.getChannelData(0))).text.trim();
    } finally {
      ctx.close();
    }
  }

  var MIC = '<svg width="22" height="22" viewBox="0 0 800 800" fill="none" stroke="currentColor" stroke-width="47" stroke-linecap="round" aria-hidden="true" style="vertical-align:-5px;margin-right:8px"><rect x="276" y="74" width="248" height="439" rx="124" fill="currentColor" stroke="none"/><path d="M206 333v55c0 107 87 197 194 197s194-90 194-197v-55M400 590v120M280 711h240"/></svg>';
  var LABEL = MIC + "Record your expense by voice";

  var $ = function (id) { return document.getElementById(id); };
  var form = $("form");
  var box = document.createElement("div");
  box.className = "field";
  box.innerHTML = '<button class="btn" type="button">' + LABEL + '</button><p class="sub" role="status"></p>';
  form.prepend(box);
  var btn = box.querySelector("button"), msg = box.querySelector("p"), rec = null;

  btn.addEventListener("click", async function () {
    if (rec && rec.state === "recording") { rec.stop(); return; }
    btn.disabled = true;
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      var chunks = [];
      var current = rec = new MediaRecorder(stream);
      current.ondataavailable = function (e) { chunks.push(e.data); };
      current.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        send(new Blob(chunks, { type: current.mimeType }));
      };
      current.start();
      btn.innerHTML = MIC + "Stop recording";
      msg.textContent = "Listening… for example: spent 200 rupees on food by UPI";
      setTimeout(function () { if (current.state === "recording") current.stop(); }, 8000);
    } catch (e) {
      msg.textContent = "Please allow microphone access.";
    }
    btn.disabled = false;
  });

  async function send(blob) {
    btn.disabled = true;
    msg.textContent = "Converting… the first time takes longer.";
    try {
      fill(await transcribe(blob));
    } catch (e) {
      msg.textContent = "Could not convert speech. Check your internet and try again.";
    }
    btn.disabled = false;
    btn.innerHTML = LABEL;
  }

  // Words that point to a category. Add your own here.
  var WORDS = {
    Food: /\b(lunch|dinner|breakfast|tea|coffee|snacks?|groceries|biryani|milk|vegetables|fruits?)\b/,
    Transport: /\b(auto|bus|train|cab|taxi|uber|ola|petrol|diesel|metro|parking)\b/,
    Housing: /\b(rent|maintenance)\b/,
    Utilities: /\b(electricity|water|gas|internet|wifi|recharge|mobile bill)\b/,
    Shopping: /\b(shirt|shoes|dress|clothes|amazon|flipkart)\b/,
    Health: /\b(medicines?|doctor|hospital|pharmacy|gym)\b/,
    Entertainment: /\b(movie|netflix|games?|concert)\b/,
    Education: /\b(books?|pens?|notebooks?|fees?|course|stationery)\b/
  };

  // The name is what is left after removing amount, payment and filler words
  function findName(t) {
    return t
      .replace(/\b(?:(?:by|using|via|through|with|in)\s+)?(?:u\.?\s?p\.?\s?i|gpay|google pay|phonepe|cash|credit card|debit card|card|fund transfer|bank transfer)(?![a-z])/g, " ")
      .replace(/(?:₹|\brs\.?)?\s*\d+(?:\.\d+)?\s*(?:rupees?|rs\b)?/g, " ")
      .replace(/[.,!?₹]/g, " ")
      .replace(/\b(hello|hi|hey|okay|ok|so|i|we|have|has|had|just|spent|spend|paid|pay|bought|buy|gave|add|added|expense|amount|rupees?|today|on|for|of|a|an|the|my|some|was|is|it)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function fill(text) {
    var clean = text.replace(/(\d),(?=\d)/g, "$1").toLowerCase();
    var amount = clean.match(/\d+(\.\d+)?/);
    if (amount) $("amount").value = amount[0];

    var options = Array.from($("category").options);
    var category = options.find(function (o) {
      return clean.indexOf(o.value.toLowerCase()) >= 0;
    });
    if (!category) {
      var guess = Object.keys(WORDS).find(function (k) { return WORDS[k].test(clean); });
      category = options.find(function (o) { return o.value === guess; });
    }
    if (category) {
      $("category").value = category.value;
      $("category").dispatchEvent(new Event("change", { bubbles: true }));
    }

    var pay = /u\.?\s?p\.?\s?i\b|gpay|google pay|phonepe/.test(clean) ? "UPI"
      : /card/.test(clean) ? "Credit card"
      : /transfer/.test(clean) ? "Fund transfer"
      : /cash/.test(clean) ? "Cash" : "";
    if (pay) $("pay").value = pay;

    var name = findName(clean) || (category ? category.value : "");
    if (name) $("name").value = name.charAt(0).toUpperCase() + name.slice(1, 60);

    msg.textContent = 'Heard: "' + text + '". Check the details, then tap Add expense.';
  }
})();
