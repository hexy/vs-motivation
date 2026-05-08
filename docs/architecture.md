# Архитектура VS Code Style Rank (v0.4)

> Статус: реализовано. См. тег `v0.5`.

## Ветвление

- `main` — стабильные релизы, каждый коммит — тэг `v*`
- `develop` — интеграция фич
- `feat/*` — фиче-ветки
- См. [CONTRIBUTING.md](../CONTRIBUTING.md)

## Цель

VS Code extension на TypeScript, который отслеживает изменения текста в активных редакторах, начисляет `stylePoints`, вычисляет `styleRank` по шкале до `SSS` и отображает результат в интерфейсе VS Code.

Исходное требование находится в [`../first.txt`](../first.txt):

```text
плагин для VS code, который при вводе символов показывает очки стиля как в Devil May Cry 5. Каждый ввод символов повышает ранг стиля, нажатие backspace и delete понижает ранг стиля. SSS максимальный ранг.
```

## Базовый стек

- TypeScript.
- VS Code Extension API.
- `yo code` или ручной минимальный шаблон extension-проекта.
- Тесты на чистую доменную логику без запуска VS Code там, где возможно.

Рекомендуемая структура:

- [`package.json`](../package.json) - manifest расширения, команды, настройки, scripts.
- [`tsconfig.json`](../tsconfig.json) - компиляция TypeScript.
- [`src/extension.ts`](../src/extension.ts) - точка входа `activate/deactivate`, связывание сервисов.
- [`src/domain/styleEngine.ts`](../src/domain/styleEngine.ts) - подсчет очков, рангов, комбо и штрафов.
- [`src/domain/rankTable.ts`](../src/domain/rankTable.ts) - таблица рангов и пороги.
- [`src/vscode/changeClassifier.ts`](../src/vscode/changeClassifier.ts) - классификация изменений VS Code: ввод, удаление, замена, paste.
- [`src/state/sessionState.ts`](../src/state/sessionState.ts) - состояние текущей style-сессии.
- [`src/ui/statusBarPresenter.ts`](../src/ui/statusBarPresenter.ts) - MVP-отображение в Status Bar.
- [`src/ui/hudPresenter.ts`](../src/ui/hudPresenter.ts) - Webview Panel HUD с CSS-анимациями (ViewColumn.Beside).
- [`src/ui/stylePresenter.ts`](../src/ui/stylePresenter.ts) - общий интерфейс слоя отображения.
- [`src/ui/editorDecorationPresenter.ts`](../src/ui/editorDecorationPresenter.ts) - подсветка текущей строки цветом ранга.
- [`src/config/configuration.ts`](../src/config/configuration.ts) - чтение настроек, включая decay и кастомные пороги рангов.
- [`src/test/styleEngine.test.ts`](../src/test/styleEngine.test.ts) - тесты рангов, начисления, decay.
- [`src/test/rankTable.test.ts`](../src/test/rankTable.test.ts) - тесты таблицы рангов, парсинг кастомных порогов, прогресс.
- [`src/test/changeClassifier.test.ts`](../src/test/changeClassifier.test.ts) - тесты классификации изменений.

## Архитектурная Идея

Разделить расширение на три слоя:

1. VS Code integration: слушает события редактора и превращает их в доменные события.
2. Domain engine: ничего не знает про VS Code, только принимает действия и возвращает новое состояние.
3. Presentation: показывает состояние через Status Bar сейчас и через HUD/оверлей позже.

```mermaid
flowchart TD
    VscodeEvents[VS Code Text Events] --> ChangeClassifier[Change Classifier]
    ChangeClassifier --> StyleEngine[Style Engine]
    StyleEngine --> SessionState[Session State]
    SessionState --> PresenterRouter[Presenter Router]
    PresenterRouter --> StatusBar[Status Bar MVP]
    PresenterRouter --> HudOverlay[Future HUD Overlay]
    Configuration[Extension Configuration] --> StyleEngine
    Configuration --> PresenterRouter
```

## Доменная Модель

Основные типы:

```ts
type StyleRank = "D" | "C" | "B" | "A" | "S" | "SS" | "SSS";

type StyleAction =
  | { type: "input"; charCount: number }
  | { type: "delete"; charCount: number }
  | { type: "replace"; inserted: number; deleted: number }
  | { type: "reset" };

interface StyleState {
  points: number;
  rank: StyleRank;
  combo: number;
  lastActionAt: number;
}
```

Начальная шкала рангов для MVP:

- `D`: 0+
- `C`: 50+
- `B`: 120+
- `A`: 250+
- `S`: 450+
- `SS`: 700+
- `SSS`: 1000+

Правила MVP:

- Ввод символов увеличивает очки: `+1` за символ, с возможным множителем комбо.
- Backspace/Delete уменьшают очки: `-2` за удаленный символ.
- Очки не уходят ниже `0`.
- `SSS` является верхним рангом, но очки могут продолжать расти или ограничиваться настройкой `maxPoints`.
- Замена текста считается как удаление плюс ввод, чтобы paste/replace обрабатывались предсказуемо.
- Автоформатирование и массовые вставки лучше ограничивать настройкой `maxChangeSize`, чтобы случайный paste не ломал баланс.

## Классификация Изменений

Использовать `workspace.onDidChangeTextDocument`.

Для каждого `TextDocumentContentChangeEvent`:

- Если `text.length > 0` и `rangeLength === 0` - это ввод/вставка.
- Если `text.length === 0` и `rangeLength > 0` - это удаление.
- Если `text.length > 0` и `rangeLength > 0` - это замена.
- Если изменение слишком большое, можно игнорировать или применять ограниченный вес.

Важно: VS Code не всегда сообщает, была ли нажата именно клавиша Backspace или Delete. Надежнее считать любое удаление текста штрафом. Это соответствует пользовательскому смыслу и не завязано на низкоуровневые key events.

## Слой Отображения

Для MVP использовать Status Bar:

- Текст: `Style: A 312 pts`.
- Для `S/SS/SSS` можно менять цвет через `ThemeColor` или codicon.
- Команда по клику: показать подробности или сбросить счетчик.

Интерфейс для будущего HUD:

```ts
interface StylePresenter {
  show(state: StyleState): void;
  dispose(): void;
}
```

`statusBarPresenter` реализует этот интерфейс сразу. `hudPresenter` можно добавить позже через Webview panel, editor decoration или webview view. Для эффекта в стиле DMC5 наиболее гибкий вариант - Webview View / Webview Panel, но он сложнее и должен идти после стабильного engine.

## Настройки Расширения

Настройки в [`package.json`](../package.json):

- `vsMotivation.enabled`: включает/выключает подсчет.
- `vsMotivation.displayMode`: `statusBar`, `hud`, `both`, `full`.
- `vsMotivation.pointsPerChar`: очки за ввод.
- `vsMotivation.deletePenaltyPerChar`: штраф за удаление.
- `vsMotivation.maxPoints`: лимит очков или `0` без лимита.
- `vsMotivation.maxChangeSize`: лимит символов для одного изменения.
- `vsMotivation.decay.enabled`: постепенное спадание комбо/очков.
- `vsMotivation.decay.idleDelay`: время бездействия до спада.
- `vsMotivation.decay.tickInterval`: интервал тика спада.
- `vsMotivation.decay.pointsPerTick`: очков за тик спада.
- `vsMotivation.decay.comboPerTick`: комбо за тик спада.
- `vsMotivation.resetOnFileChange`: сброс при смене файла.
- `vsMotivation.editorDecoration`: подсветка строки цветом ранга.
- `vsMotivation.rankThresholds`: кастомные пороги для рангов.

## Команды

Добавить команды:

- `vsMotivation.resetStyle` - сбросить очки и ранг.
- `vsMotivation.toggle` - включить/выключить расширение.
- `vsMotivation.showStats` - показать текущее состояние.

## Реализованные Этапы

1. ✅ Создать минимальный TypeScript VS Code extension scaffold.
2. ✅ Реализовать `rankTable` и `styleEngine` как чистую доменную логику.
3. ✅ Покрыть `styleEngine` тестами: ввод, удаление, замена, нижняя граница `0`, достижение `SSS`.
4. ✅ Подключить `onDidChangeTextDocument` и `changeClassifier`.
5. ✅ Реализовать `StatusBarPresenter` и связать его с состоянием.
6. ✅ Добавить команды `reset`, `toggle`, `showStats`.
7. ✅ Добавить настройки в `package.json` и чтение через `workspace.getConfiguration`.
8. ✅ Заложить `StylePresenter` и Presenter Router.
9. ✅ Реализовать HUD: Webview Panel (ViewColumn.Beside) с CSS-анимациями.
10. ✅ Добавить decay-систему (спадание очков/комбо при простое).
11. ✅ Добавить editor decorations (подсветка строки цветом ранга).
12. ✅ Кастомные пороги рангов через `rankThresholds`.

## Риски И Решения

- Нельзя надежно отличить Backspace от Delete через обычные text document events. Решение: штрафовать любое удаление текста.
- Paste может мгновенно поднять ранг. Решение: `maxChangeSize` и отдельное правило для массовых изменений.
- Автоформатирование может выглядеть как серия замен. Решение: ограничение размера изменения и возможность игнорировать изменения неактивного документа.
- HUD поверх редактора сложнее, чем Status Bar. Решение: сначала стабильный MVP, затем отдельный presenter без изменения доменной логики.

## Критерии Готовности MVP

- При вводе символов очки растут, ранг повышается по таблице.
- При удалении символов очки уменьшаются, ранг может понижаться.
- Максимальный отображаемый ранг - `SSS`.
- Состояние показывается в Status Bar.
- Есть команда сброса.
- Доменная логика покрыта unit-тестами.
- Архитектура позволяет подключить HUD/оверлей без переписывания `styleEngine`.

