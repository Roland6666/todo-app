# Todo App Specification

## Feature: Add a todo

```gherkin
Scenario: Add a new todo
  Given the todo list is empty
  When I add a todo with the title "Buy groceries"
  Then the todo list should contain 1 todo
  And the todo "Buy groceries" should be marked as incomplete

Scenario: Add multiple todos
  Given the todo list is empty
  When I add a todo with the title "Buy groceries"
  And I add a todo with the title "Walk the dog"
  Then the todo list should contain 2 todos
```

## Feature: Complete a todo

```gherkin
Scenario: Mark a todo as complete
  Given a todo "Buy groceries" exists and is incomplete
  When I mark "Buy groceries" as complete
  Then the todo "Buy groceries" should be marked as complete
  And the todo "Buy groceries" should be removed from the main todo list
  And the todo "Buy groceries" should appear in the completed list at the bottom of the page
  And a confetti animation should be displayed to celebrate
  And an undo toast should appear with the message "Task completed!"

Scenario: Undo completing a todo
  Given a todo "Buy groceries" exists and is incomplete
  When I mark "Buy groceries" as complete
  And I click undo on the toast
  Then the todo "Buy groceries" should be marked as incomplete
  And the todo "Buy groceries" should appear in the main todo list
  And a reverse confetti animation should play, sucking the confetti back up
  And the undo toast should disappear

Scenario: Undo toast disappears after timeout
  Given a todo "Buy groceries" exists and is incomplete
  When I mark "Buy groceries" as complete
  Then the undo toast should appear
  When the undo toast times out
  Then the undo toast should disappear

Scenario: Confetti should not appear when uncompleting a todo directly
  Given a todo "Buy groceries" exists and is complete
  And the undo toast is not visible
  When I mark "Buy groceries" as incomplete
  Then no confetti animation should be displayed

Scenario: Mark a todo as incomplete
  Given a todo "Buy groceries" exists and is complete
  When I mark "Buy groceries" as incomplete
  Then the todo "Buy groceries" should be marked as incomplete
  And the todo "Buy groceries" should be removed from the completed list
  And the todo "Buy groceries" should appear in the main todo list

Scenario: Completed list shows only completed todos
  Given the following todos exist:
    | title          | status     |
    | Buy groceries  | incomplete |
    | Walk the dog   | complete   |
    | Clean house    | incomplete |
  Then the main todo list should contain 2 todos
  And the completed list should contain 1 todo
  And the completed list should show "Walk the dog"
```

## Feature: Edit a todo

```gherkin
Scenario: Edit the title of a todo
  Given a todo "Buy groceries" exists
  When I edit the todo "Buy groceries" to "Buy organic groceries"
  Then the todo list should contain a todo with the title "Buy organic groceries"
  And the todo list should not contain a todo with the title "Buy groceries"
```

## Feature: Delete a todo

```gherkin
Scenario: Delete a todo with confirmation
  Given a todo "Buy groceries" exists
  When I click delete on the todo "Buy groceries"
  Then a confirmation dialog should appear asking "Are you sure you want to delete this todo?"
  When I confirm the deletion
  Then the todo list should not contain a todo with the title "Buy groceries"

Scenario: Cancel deleting a todo
  Given a todo "Buy groceries" exists
  When I click delete on the todo "Buy groceries"
  Then a confirmation dialog should appear asking "Are you sure you want to delete this todo?"
  When I cancel the deletion
  Then the todo "Buy groceries" should still exist

Scenario: Delete a todo from a list with multiple items
  Given the following todos exist:
    | title          | status     |
    | Buy groceries  | incomplete |
    | Walk the dog   | complete   |
  When I click delete on the todo "Walk the dog"
  And I confirm the deletion
  Then the todo list should contain 1 todo
  And the todo "Buy groceries" should be marked as incomplete
```

## Feature: Filter todos

```gherkin
Scenario: Filter by incomplete todos
  Given the following todos exist:
    | title          | status     |
    | Buy groceries  | incomplete |
    | Walk the dog   | complete   |
    | Clean house    | incomplete |
  When I filter by "incomplete"
  Then I should see 2 todos
  And I should see "Buy groceries"
  And I should see "Clean house"

Scenario: Filter by complete todos
  Given the following todos exist:
    | title          | status     |
    | Buy groceries  | incomplete |
    | Walk the dog   | complete   |
  When I filter by "complete"
  Then I should see 1 todo
  And I should see "Walk the dog"

Scenario: Show all todos
  Given the following todos exist:
    | title          | status     |
    | Buy groceries  | incomplete |
    | Walk the dog   | complete   |
  When I filter by "all"
  Then I should see 2 todos
```

## Feature: Persist todos

```gherkin
Scenario: Todos are saved to local storage
  Given the todo list is empty
  When I add a todo with the title "Buy groceries"
  And I reload the page
  Then the todo list should contain 1 todo
  And the todo "Buy groceries" should be marked as incomplete

Scenario: Completed status is persisted
  Given a todo "Buy groceries" exists and is incomplete
  When I mark "Buy groceries" as complete
  And I reload the page
  Then the todo "Buy groceries" should be marked as complete
  And the todo "Buy groceries" should appear in the completed list

Scenario: Deleted todos are removed from storage
  Given a todo "Buy groceries" exists
  When I click delete on the todo "Buy groceries"
  And I confirm the deletion
  And I reload the page
  Then the todo list should not contain a todo with the title "Buy groceries"
```
