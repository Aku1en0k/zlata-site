// 1. Показать / скрыть дополнительный текст на главной странице
const showMoreButton = document.getElementById("showMore");
const moreText = document.getElementById("moreText");

if (showMoreButton && moreText) {
  showMoreButton.addEventListener("click", () => {
    const isHidden = moreText.classList.toggle("d-none");
    showMoreButton.textContent = isHidden ? "Подробнее" : "Скрыть";
    showMoreButton.setAttribute("aria-expanded", String(!isHidden));
  });
}

// 2. Динамический список проектов на странице «О проекте»
const projectsContainer = document.getElementById("projects");
const projects = [
  {
    title: "Мой первый сайт",
    description: "Небольшой сайт обо мне, созданный с помощью HTML и CSS."
  },
  {
    title: "Изучение JavaScript",
    description: "Добавление кнопок, интерактивных элементов и проверки формы."
  },
  {
    title: "Дальнейшие идеи",
    description: "Планы по развитию и улучшению моего сайта."
  }
];

if (projectsContainer) {
  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.description;

    card.append(title, description);
    projectsContainer.appendChild(card);
  });
}

// 3. Проверка формы без перезагрузки страницы
const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const message = document.getElementById("message");
    const formMessage = document.getElementById("formMessage");

    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const messageError = document.getElementById("messageError");

    nameError.textContent = "";
    emailError.textContent = "";
    messageError.textContent = "";
    formMessage.textContent = "";
    formMessage.className = "form-message";

    let isValid = true;

    if (!name.value.trim()) {
      nameError.textContent = "Введите имя.";
      isValid = false;
    }

    if (!email.value.trim()) {
      emailError.textContent = "Введите электронную почту.";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      emailError.textContent = "Проверьте правильность email.";
      isValid = false;
    }

    if (!message.value.trim()) {
      messageError.textContent = "Введите сообщение.";
      isValid = false;
    }

    if (!isValid) {
      formMessage.textContent = "Пожалуйста, исправьте ошибки в форме.";
      formMessage.classList.add("error");
      return;
    }

    const button = contactForm.querySelector('button');
    button.disabled = true;
    try {
      const review = {name: name.value.trim(), message: message.value.trim()};
      const mode = await shared;
      if (mode === null) throw Error();
      if (mode) {
        const response = await fetch('api/reviews', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(review)
        });
        if (!response.ok) throw Error();
      } else {
        const rows = localReviews();
        rows.unshift({...review, date: Date.now()});
        localStorage.setItem(key, JSON.stringify(rows));
      }
      contactForm.reset();
      location.assign('reviews.html');
    } catch {
      formMessage.textContent = 'Не удалось сохранить отзыв. Попробуйте ещё раз.';
      formMessage.classList.add('error');
    } finally {
      button.disabled = false;
    }
  });
}

const scope = document.querySelector('#scope');
const list = document.querySelector('#reviews');
const key = 'zlata:reviews:' + location.pathname.replace(/[^/]+$/, '');
const localReviews = () => JSON.parse(localStorage.getItem(key) || '[]');
const shared = scope && loadReviews();

async function loadReviews() {
  try {
    let rows;
    let online = false;
    if (location.protocol !== 'file:') {
      const response = await fetch('api/reviews', {cache:'no-store'});
      if (response.ok) {
        rows = await response.json();
        online = true;
      } else if (response.status !== 404) throw Error();
    }
    scope.textContent = online ? 'Имя и текст отзыва видны всем посетителям.' :
      'На статическом сайте отзывы видны только в этом браузере.';
    if (list) {
      rows = rows || localReviews();
      list.textContent = rows.length ? '' : 'Здесь пока нет отзывов.';
      for (const row of rows) {
        const card = document.createElement('article');
        card.className = 'project-card';
        const author = document.createElement('h2');
        author.textContent = row.name;
        const time = document.createElement('small');
        time.textContent = new Date(row.date).toLocaleString('ru-RU');
        const body = document.createElement('p');
        body.textContent = row.message;
        card.append(author, time, body);
        list.append(card);
      }
    }
    return online;
  } catch {
    scope.textContent = 'Не удалось загрузить отзывы. Обновите страницу.';
    if (list) list.textContent = '';
    if (contactForm) contactForm.querySelector('button').disabled = true;
    return null;
  }
}
