<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sri Murugan Traders | Turmeric, seed and pulse supply from Gundlupet</title>
<meta name="description" content="Sri Murugan Traders, Terakanambi. Turmeric, sunflower seeds, horsegram and jowar, bought from farmers and delivered across India since 1998." />
<meta name="theme-color" content="#070b1c" />
<link rel="icon" href="images/smt-logo.svg" type="image/svg+xml" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Stencil+Display:wght@700;900&family=Hind:wght@400;600&family=Noto+Sans+Kannada:wght@400;600;900&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="styles.css" />
</head>
<body class="intro">
<canvas id="gl" aria-hidden="true"></canvas>
<div class="cur" aria-hidden="true"></div>
<div class="intro-cap" aria-hidden="true">Sri Murugan Traders</div>

<header class="bar">
  <a class="logo" href="#top" aria-label="Sri Murugan Traders, back to top"><img src="images/smt-logo.svg" data-logo alt="" width="105" height="40" /><span>Sri Murugan Traders</span></a>
  <nav id="mainNav" aria-label="Main">
    <a href="#about">About</a><a href="#explore">Products</a><a href="#quote">Get a price</a><a href="#supply">Where we supply</a><a href="#contact">Contact</a>
    <a class="nav-call" href="tel:+917619355182">Call now</a>
  </nav>
  <div class="tools"><button class="tool" id="lang" type="button" aria-label="Switch language">ಕನ್ನಡ</button><button class="tool" id="theme" type="button" aria-label="Switch colour mode">Dark</button></div>
  <a class="call mag" href="tel:+917619355182">Call now</a>
  <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="mainNav" aria-label="Menu"><span></span><span></span><span></span></button>
</header>

<main id="top">
  <section class="hero" data-shape="wave">
    <div class="hero-copy">
    <h1>Turmeric, seed and pulses, from the farms around Gundlupet.</h1>
    <p class="lead">Turmeric, seed and pulses bought from the farms around us and shipped to mills and makers across India.</p>
    <div class="row"><a class="talk-btn mag" id="talkBtn" href="#contact"><span>Talk to us</span><i aria-hidden="true">→</i></a></div>
    <dl class="stats"><div><dt>Years in business</dt><dd data-to="years">28</dd></div><div><dt>Crops supplied</dt><dd data-to="4">4</dd></div></dl>
    </div>
    <div class="stamp-wrap"><img class="hero-logo" src="images/smt-logo.svg" data-logo alt="Sri Murugan Traders: From farm to your factory" width="837" height="318" /></div>
  </section>

  <section id="about" class="tunnel-sec" data-shape="helix" aria-labelledby="t0">
    <div class="about-head">
      <p class="kicker">About us</p>
      <h2 id="t0">Sri Murugan Traders welcomes you.</h2>
    </div>
    <div class="stage" id="aboutStage">
      <canvas id="tunnelCanvas" aria-hidden="true"></canvas>
      <div class="about-cards">
        <p class="about-p">Sri Murugan Traders is a supplier company founded by Mr. Dharma Raj V E (Sundar Raj) in Terakanambi, Gundlupet Taluk, Karnataka, India. We are professional suppliers of turmeric, sunflower seeds, pulses and grains, with a focus on quality, safety and timely delivery.</p>
        <p class="about-p">With over two decades of experience, we understand the business well. We are passionate professionals with a hands-on approach, and we work to keep our promise and deliver satisfaction. We guarantee the best quality in our products because sourcing, packaging and delivery all take place at our company.</p>
      </div>
      <div class="tunnel-cursor" id="tunnelCursor" aria-hidden="true">Hold to fly faster</div>
    </div>
  </section>

  <section id="explore" class="sec" data-shape="torus" aria-labelledby="t1">
    <h2 id="t1">What we supply</h2>
    <div class="mc" id="mc" role="group" aria-label="Our products"></div>
    <div class="explore">
      <div class="hud" id="hud" role="tabpanel" aria-live="polite">
        <p class="hud-n" id="hn"></p>
        <h3 id="hname"></h3>
        <div class="hbody" id="hbody"></div>
        <a class="btn ghost" id="hreq" href="#quote">Request a sample</a>
      </div>
    </div>
    <p class="note">Need something else? We trade other pulses and grains through the season. <a href="tel:+917619355182">Call and ask.</a></p>
  </section>

  <section id="quote" class="sec" data-shape="wave" aria-labelledby="t3">
    <h2 id="t3">Get a price in one message</h2>
    <p class="lead2">Pick what you need. We write the message and open WhatsApp for you.</p>
    <div class="builder">
      <fieldset><legend>Your details</legend><div class="two"><input id="qm" type="text" placeholder="Your name" aria-label="Your name" /><input id="qo" type="text" placeholder="Company" aria-label="Company" /></div></fieldset>
      <fieldset><legend>Product</legend><div class="chips" id="cp"></div></fieldset>
      <fieldset><legend>Quantity</legend><div class="qty"><input id="qn" type="number" min="1" value="10" aria-label="Quantity" /><select id="qu" aria-label="Unit"><option>quintal</option><option>tonne</option><option>kg</option></select></div></fieldset>
      <fieldset><legend>Packing</legend><div class="chips" id="ck"></div></fieldset>
      <fieldset><legend>Deliver to</legend><input id="qc" type="text" placeholder="Your city" aria-label="City" /></fieldset>
      <fieldset><legend>Notes</legend><input id="qt" type="text" placeholder="Notes (optional)" aria-label="Notes" /></fieldset>
      <div class="preview"><p id="pv"></p><a id="send" class="btn mag" target="_blank" rel="noopener" href="#">Send on WhatsApp</a></div>
    </div>
  </section>

  <section id="journey" class="sec" data-shape="helix" aria-labelledby="t2">
    <h2 id="t2">Farm to your factory</h2>
    <p class="lead2">From direct farmer sourcing to final delivery, we ensure a reliable and transparent supply chain.</p>
    <div class="track"><i id="fill"></i>
      <ol>
        <li><h3>Direct farmer sourcing</h3><p>We procure agricultural commodities directly from farmers across our sourcing regions.</p></li>
        <li><h3>End-to-end traceability</h3><p>We maintain transparency and traceability from farm procurement to final delivery.</p></li>
        <li><h3>Sustainability is our vision</h3><p>We believe in responsible sourcing, supporting farming communities and building a sustainable agricultural supply chain.</p></li>
      </ol>
    </div>
  </section>

  <section id="supply" class="supply-sec" data-shape="wave" aria-labelledby="t7">
    <div class="supply-grid">
      <div class="supply-copy">
        <h2 id="t7">Where we supply</h2>
        <p class="lead2">From Terakanambi to seven states.</p>
        <ol class="supply-list" id="supplyList" aria-label="States we supply">
          <li><span class="n">01</span><span class="t">Kerala</span></li>
          <li><span class="n">02</span><span class="t">Tamil Nadu</span></li>
          <li><span class="n">03</span><span class="t">Karnataka</span></li>
          <li><span class="n">04</span><span class="t">Andhra Pradesh</span></li>
          <li><span class="n">05</span><span class="t">Telangana</span></li>
          <li><span class="n">06</span><span class="t">Gujarat</span></li>
          <li><span class="n">07</span><span class="t">Maharashtra</span></li>
        </ol>
      </div>
      <div>
        <div class="map-stage" id="mapStage"><canvas id="mapCanvas" aria-hidden="true"></canvas><div class="map-labels" id="mapLabels" aria-hidden="true"></div></div>
        <p class="map-hint">Drag to turn the map.</p>
      </div>
    </div>
  </section>

  <section id="contact" class="sec short" data-shape="torus" aria-labelledby="t4">
    <h2 id="t4">Talk to us</h2>
    <p class="lead2">The quickest way to get a price is a phone call or a WhatsApp message.</p>
    <ul class="talk" role="list">
      <li><a class="trow" href="tel:+917619355182"><span class="k">Call</span><span class="big">+91 76193 55182<span class="sub">Kishore Kumar S</span></span><span class="arr" aria-hidden="true">→</span></a></li>
      <li><a class="trow" href="https://wa.me/917619355182" target="_blank" rel="noopener"><span class="k">WhatsApp</span><span class="big">Send a message<span class="sub">+91 76193 55182</span></span><span class="arr" aria-hidden="true">→</span></a></li>
      <li><a class="trow" href="mailto:srimurugan1963@gmail.com"><span class="k">Email</span><span class="big em">srimurugan1963@gmail.com</span><span class="arr" aria-hidden="true">→</span></a></li>
      <li><a class="trow" href="https://maps.app.goo.gl/QGe2K8LC984cFqKV7?g_st=aw" target="_blank" rel="noopener" aria-label="Open Sri Murugan Traders in Google Maps"><span class="k">Visit</span><span class="big">Terakanambi, Karnataka<span class="sub">Sri Murugan Traders, Lingayath Street, Terakanambi, Karnataka 571123</span></span><span class="arr pinbtn" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg></span></a></li>
    </ul>
    <p class="biz">GSTIN 29AHSPL9609F1ZP</p>
  </section>
</main>
<footer class="foot">&copy; <span id="yr">2026</span> Sri Murugan Traders, Terakanambi</footer>
<a class="wa-float mag" href="https://wa.me/917619355182" target="_blank" rel="noopener">WhatsApp</a>
<script src="logo-data.js" defer></script>
<script src="script.js" defer></script>
<script type="module" src="tunnel.js"></script>
<script type="module" src="map3d.js"></script>
</body>
</html>
