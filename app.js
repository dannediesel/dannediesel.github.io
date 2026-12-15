'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const nav = $('#nav');
const menu = $('.burger');
const dialog = $('#demo');
const select = $('#player');
const guessForm = $('#guess');
const statusText = $('.feedback');
const historyList = $('.previous');

const translations = $$('[data-en]').map(el => [el, el.textContent, el.dataset.en]);
const labels = $$('[data-label]').map(el => [el, el.getAttribute('aria-label'), el.dataset.label]);
const titleSV = document.title;
const description = $('meta[name=description]');
const descriptionSV = description.content;
let english = false;
function tr(sv, en) {
  return english ? en : sv;
}

function setLanguage(lang, remember = false) {
  english = lang === 'en';
  document.documentElement.lang = lang;
  document.title = tr(titleSV, 'Daneyal A. · Software development in Linköping');
  description.content = tr(descriptionSV, 'I’m Daneyal, a software engineering student at Linköping University. Play Swedle and Elemental Tower Defense or explore my work on Storybook.');
  translations.forEach(([el, sv, en]) => el.textContent = tr(sv, en));
  labels.forEach(([el, sv, en]) => el.setAttribute('aria-label', tr(sv, en)));
  $$('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
  if (remember) {
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    try { localStorage.setItem('lang', lang); } catch {}
  }
}
function initialLanguage() {
  const language = new URLSearchParams(location.search).get('lang');
  if (['sv','en'].includes(language)) return language;
  try { if (localStorage.getItem('lang') === 'en') return 'en'; } catch {}
  return 'sv';
}
setLanguage(initialLanguage());
$$('[data-lang]').forEach(button => button.addEventListener('click', () => {
  setLanguage(button.dataset.lang, true);
}));
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menu.addEventListener('click', event => {
  const opening = !nav.classList.contains('open');
  toggleMenu(opening);
  if (opening && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
$('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !$('header').contains(event.relatedTarget)) toggleMenu(false);
});
matchMedia('(max-width: 46rem)').addEventListener('change', () => toggleMenu(false));
const cat = $('.pet');
let heartTimer;
cat.addEventListener('click', () => {
  clearTimeout(heartTimer);
  cat.classList.remove('love');
  void cat.offsetWidth;
  cat.classList.add('love');
  heartTimer = setTimeout(() => cat.classList.remove('love'), 1250);
});

$$('[data-example]').forEach(button => button.addEventListener('click', () => {
  $$('[data-example]').forEach(option => option.setAttribute('aria-pressed', String(button === option)));
  const rendered = $('#rendered');
  if (button.dataset.example === 'before') {
    rendered.textContent = 'Text on the **primary** button.';
  } else {
    const primary = document.createElement('strong');
    primary.textContent = 'primary';
    rendered.replaceChildren('Text on the ', primary, ' button.');
  }
}));

// Short local demonstration. This subset comes from Swedle's players.csv.
// Names, positions, birth years and preferred feet are the only fields needed here.
const roster = [
  ["Albin Ekdal", "Mittfältare", 1989, "Höger"],
  ["Alexander Isak", "Anfallare", 1999, "Höger"],
  ["Andreas Isaksson", "Målvakt", 1981, "Höger"],
  ["Dejan Kulusevski", "Mittfältare", 2000, "Vänster"],
  ["Emil Forsberg", "Mittfältare", 1991, "Höger"],
  ["Freddie Ljungberg", "Ytter", 1977, "Höger"],
  ["Henrik Larsson", "Anfallare", 1971, "Höger"],
  ["Hugo Larsson", "Mittfältare", 2004, "Höger"],
  ["Kim Källström", "Mittfältare", 1982, "Vänster"],
  ["Mikael Lustig", "Högerback", 1986, "Höger"],
  ["Olof Mellberg", "Mittback", 1977, "Höger"],
  ["Robin Olsen", "Målvakt", 1990, "Höger"],
  ["Sebastian Larsson", "Mittfältare", 1985, "Höger"],
  ["Victor Lindelöf", "Mittback", 1994, "Höger"],
  ["Viktor Gyökeres", "Anfallare", 1998, "Höger"],
  ["Zlatan Ibrahimović", "Anfallare", 1981, "Höger"]
];
const positions = {
  'Mittfältare': 'Midfielder', 'Anfallare': 'Forward', 'Mittback': 'Centre-back',
  'Målvakt':'Goalkeeper', 'Ytter':'Winger', 'Högerback':'Right-back'
};
const maxGuesses = 8;
let answer;
const guesses = [];
function choices() {
  select.replaceChildren(new Option(tr('Välj spelare', 'Choose a player'), ''));
  select.options[0].disabled = true;
  roster.forEach((player, index) => {
    if (!guesses.includes(player)) select.add(new Option(player[0], String(index)));
  });
  select.selectedIndex = 0;
}
function startRound() {
  const remaining = roster.filter(p => p !== answer);
  answer = remaining[Math.floor(Math.random() * remaining.length)];
  guesses.length = 0;
  historyList.replaceChildren();
  statusText.classList.remove('won');
  statusText.textContent = tr('0 av 8 gissningar', '0 of 8 guesses');
  guessForm.hidden = false;
  choices();
}
function comparison(player) {
  const [name, position, year, foot] = player;
  const row = document.createElement('div');
  row.className = 'guess';
  const heading = document.createElement('b');
  heading.textContent = name;
  const fields = document.createElement('p');
  const role = tr(position, positions[position]);
  const preferred = foot === 'Höger' ? tr('Högerfot','Right foot') : tr('Vänsterfot','Left foot');
  function add(text, same) {
    const value = document.createElement('span');
    value.className = same ? 'match' : 'miss';
    value.textContent = text;
    fields.append(value);
  }
  const exact = tr(' (rätt)',' (match)');
  const different = tr(' (fel)',' (different)');
  add(role + (position === answer[1] ? exact : different), position === answer[1]);
  const yearClue = year === answer[2] ? exact : year < answer[2] ?
    tr(' (född senare)', ' (born later)') : tr(' (född tidigare)', ' (born earlier)');
  add(year + yearClue, year === answer[2]);
  add(preferred + (foot === answer[3] ? exact : different), foot === answer[3]);
  row.append(heading, fields);
  return row;
}
guessForm.addEventListener('submit', event => {
  event.preventDefault();
  if (select.value === '' || guessForm.hidden) return;
  const player = roster[Number(select.value)];
  if (!player || guesses.includes(player)) return;
  guesses.push(player);
  historyList.prepend(comparison(player));
  const n = guesses.length;
  const success = player === answer;
  statusText.classList.toggle('won', success);
  if (success || n === maxGuesses) {
    guessForm.hidden = true;
    statusText.textContent = success ?
      tr('Rätt! ' + answer[0] + ' på försök ' + n + '.', 'Correct! ' + answer[0] + ' on try ' + n + '.') :
      tr('Slut på försök. Svaret var ', 'Out of guesses. The answer was ') + answer[0] + '.';
    $('#restart').focus({preventScroll:true});
  } else {
    statusText.textContent = tr(n + ' av 8 gissningar', n + ' of 8 guesses');
    choices();
    select.focus({preventScroll:true});
  }
  dialog.scrollTop = 0;
});
$$('[data-demo]').forEach(button => button.addEventListener('click', () => {
  startRound();
  dialog.showModal();
  dialog.scrollTop = 0;
}));
$('#restart').addEventListener('click', () => {
  startRound();
  dialog.scrollTop = 0;
  select.focus({preventScroll:true});
});
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
