/**
 * Создаёт Google Форму и Google Таблицу для результатов квиза по географии.
 *
 * Как запустить (один раз):
 * 1. Откройте https://script.google.com/create (удобнее с компьютера).
 * 2. Удалите всё в редакторе и вставьте этот код. Нажмите «Сохранить».
 * 3. Вверху выберите функцию createQuizResultsForm и нажмите «Выполнить».
 * 4. Разрешите доступ: «Проверить разрешения» → ваш аккаунт → «Дополнительно» →
 *    «Перейти на страницу проекта» → «Разрешить».
 * 5. В «Журнале выполнения» появится строка, которая начинается с {"url":
 *    Скопируйте её целиком и пришлите в чат — квиз начнёт отправлять туда результаты.
 *
 * Вопросы в созданной форме не удаляйте и не меняйте их порядок: иначе результаты
 * перестанут приходить. Переименовать вопрос можно.
 */
function createQuizResultsForm() {
  var form = FormApp.create('Квиз по географии — результаты');
  form.setDescription('Сюда автоматически приходят результаты квиза по географии. Вопросы не меняйте и не удаляйте.');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  try { form.setRequireLogin(false); } catch (e) {}

  var fields = [
    ['name', 'Ученик', false],
    ['grade', 'Класс', false],
    ['score', 'Баллы', false],
    ['mark', 'Отметка', false],
    ['how', 'Секция и итог', false],
    ['ans', 'Ответы', true]
  ];
  var items = fields.map(function (f) {
    return f[2] ? form.addParagraphTextItem().setTitle(f[1]) : form.addTextItem().setTitle(f[1]);
  });

  var ss = SpreadsheetApp.create('Квиз по географии — результаты');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // Номера полей (entry.…) берём из ссылки на заполненную форму: так они точно совпадут.
  var resp = form.createResponse();
  items.forEach(function (it, i) { resp.withItemResponse(it.createResponse('v' + i)); });
  var pre = resp.toPrefilledUrl();
  var e = {};
  fields.forEach(function (f, i) {
    var m = pre.match(new RegExp('(entry\\.\\d+)=v' + i + '(?:&|$)'));
    e[f[0]] = m ? m[1] : '';
  });

  var url = form.getPublishedUrl().replace(/\/viewform.*$/, '/formResponse');
  Logger.log('Пришлите эту строку в чат:');
  Logger.log(JSON.stringify({ url: url, e: e }));
  Logger.log('Таблица с результатами: ' + ss.getUrl());
}
