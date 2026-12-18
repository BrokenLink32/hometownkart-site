// The stores, in one place, for every page: an iPhone or iPad gets the App Store, everything else Google Play (with the link's
// code in Play's install referrer, so a new player lands in the race or friendship after installing).
// APP_STORE_ID: the app's Apple ID (App Store Connect › the app › App Information › Apple ID, digits only). Empty until the
// iPhone version is live: iPhones and iPads then see "Coming soon to iPhone" instead of a store button.
var HK_STORES = (function () {
  var APP_STORE_ID = "6827880312";
  var PLAY = "https://play.google.com/store/apps/details?id=com.hometownkart.bulli";
  // iPadOS asks for desktop sites: it reads as a Mac with a touch screen
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return {
    ios: ios,
    appStore: APP_STORE_ID ? "https://apps.apple.com/app/id" + APP_STORE_ID : "",
    play: function (referrer) { return referrer ? PLAY + "&referrer=" + encodeURIComponent(referrer) : PLAY; },
    // the page's store button (id "play"): the App Store on an iPhone or iPad, else Google Play with the referrer
    button: function (el, referrer) {
      if (!el) return;
      if (!ios) { el.href = this.play(referrer); return; }
      if (this.appStore) { el.href = this.appStore; el.textContent = "Download on the App Store"; return; }
      el.removeAttribute("href"); el.textContent = "Coming soon to iPhone"; el.classList.add("soon");
    }
  };
})();
