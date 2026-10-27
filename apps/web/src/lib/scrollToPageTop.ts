/** Call after changing a learning screen; wait for React to replace its content. */
export function scrollToPageTop(){
 window.requestAnimationFrame(()=>{
  window.scrollTo({top:0,left:0,behavior:'instant'});
 });
}
