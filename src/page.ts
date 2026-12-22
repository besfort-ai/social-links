import { startBoard } from './board';

const panel = document.querySelector<HTMLElement>('.intro')!;
const list = document.querySelector<HTMLElement>('.links')!;
const links = [...list.querySelectorAll('a')];
const board = startBoard(panel.querySelector('canvas')!, panel.querySelector<HTMLElement>('.words')!, links);

// Once after loading, the board runs through all the icons. Anything the visitor does ends the tour.
let tour = 0;
function endTour() {
  clearInterval(tour);
  for (const link of links) link.classList.remove('shown');
}
if (!board.calm()) {
  let next = 0;
  tour = window.setInterval(() => {
    links[next - 1]?.classList.remove('shown');
    const link = links[next++];
    link?.classList.add('shown');
    board.show(link);
    if (!link) endTour();
  }, 480);
}

const linkOf = (event: Event) => (event.target as Element).closest('a') ?? undefined;
const point = (event: Event) => {
  endTour();
  board.show(linkOf(event));
};
list.addEventListener('pointerover', point);
list.addEventListener('pointerdown', point);
list.addEventListener('focusin', point);
list.addEventListener('focusout', () => board.show());
list.addEventListener('pointerleave', () => board.show(links.find((link) => link.matches(':focus-visible'))));
panel.addEventListener('pointerenter', () => {
  endTour();
  board.show();
});
// Coming back with the browser's back button shows the calm board again.
addEventListener('pageshow', (event) => event.persisted && board.show());
