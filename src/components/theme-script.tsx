/** Runs before the first paint so the saved theme never flashes. */
export function ThemeScript() {
  const code = `try{var t=localStorage.getItem("fahem-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
