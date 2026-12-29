/* A browser still holding the old home page asks for this file; reload once to get the current page. */
if (!sessionStorage.getItem("icx-reload")) {
  sessionStorage.setItem("icx-reload", "1");
  location.reload();
}
