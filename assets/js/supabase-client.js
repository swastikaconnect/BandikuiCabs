(function () {
  var SUPABASE_URL = "https://nzoylzpbmrskhmrkgwxp.supabase.co";
  var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56b3lsenBibXJza2htcmtnd3hwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE4NTkzNDQsImV4cCI6MjA5NzQzNTM0NH0.TSxm-Lb_QVQnoKFJn4tRGAUib4Mosiu7xayCbWWeMFs";

  window.BC_SB = null;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    window.BC_SB = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
})();
