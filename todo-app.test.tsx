import { TodoAppDriver } from "./todo-app.driver";

let driver: TodoAppDriver;

beforeEach(() => {
  driver = new TodoAppDriver();
});

afterEach(() => {
  driver.teardown();
});

describe("Feature: Add a todo", () => {
  it("should add a new todo", async () => {
    driver.render();

    await driver.addTodo("Buy groceries");

    expect(driver.getTodoCount()).toBe(1);
    expect(driver.isTodoComplete("Buy groceries")).toBe(false);
  });

  it("should add multiple todos", async () => {
    driver.render();

    await driver.addTodo("Buy groceries");
    await driver.addTodo("Walk the dog");

    expect(driver.getTodoCount()).toBe(2);
  });
});

describe("Feature: Complete a todo", () => {
  it("should show confetti and undo toast when completing a todo", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.toggleTodo("Buy groceries");

    expect(driver.isTodoComplete("Buy groceries")).toBe(true);
    expect(driver.isInMainList("Buy groceries")).toBe(false);
    expect(driver.isInCompletedList("Buy groceries")).toBe(true);
    expect(driver.isConfettiVisible()).toBe(true);
    expect(driver.isUndoToastVisible()).toBe(true);
    expect(driver.getUndoToastMessage()).toBe("Task completed!");
  });

  it("should undo completion and play reverse confetti", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.toggleTodo("Buy groceries");

    await driver.clickUndo();

    expect(driver.isTodoComplete("Buy groceries")).toBe(false);
    expect(driver.isInMainList("Buy groceries")).toBe(true);
    expect(driver.isInCompletedList("Buy groceries")).toBe(false);
    expect(driver.isReverseConfettiVisible()).toBe(true);
    expect(driver.isConfettiVisible()).toBe(false);
    expect(driver.isUndoToastVisible()).toBe(false);
  });

  it("should not show confetti when uncompleting directly without undo", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.toggleTodo("Buy groceries");
    await driver.dismissUndoToast();

    await driver.toggleTodo("Buy groceries");

    expect(driver.isTodoComplete("Buy groceries")).toBe(false);
    expect(driver.isInMainList("Buy groceries")).toBe(true);
    expect(driver.isConfettiVisible()).toBe(false);
    expect(driver.isReverseConfettiVisible()).toBe(false);
  });

  it("should show completed todos in a separate list", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.addTodo("Walk the dog");
    await driver.addTodo("Clean house");
    await driver.toggleTodo("Walk the dog");

    expect(driver.getMainListCount()).toBe(2);
    expect(driver.getCompletedListCount()).toBe(1);
    expect(driver.isInMainList("Buy groceries")).toBe(true);
    expect(driver.isInMainList("Clean house")).toBe(true);
    expect(driver.isInCompletedList("Walk the dog")).toBe(true);
  });
});

describe("Feature: Edit a todo", () => {
  it("should edit the title of a todo", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.editTodo("Buy groceries", "Buy organic groceries");

    expect(driver.todoExists("Buy organic groceries")).toBe(true);
    expect(driver.todoExists("Buy groceries")).toBe(false);
  });
});

describe("Feature: Delete a todo", () => {
  it("should show a confirmation dialog when deleting", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.clickDelete("Buy groceries");

    expect(driver.isConfirmationDialogVisible()).toBe(true);
  });

  it("should delete the todo when confirmed", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.clickDelete("Buy groceries");
    await driver.confirmDeletion();

    expect(driver.todoExists("Buy groceries")).toBe(false);
  });

  it("should keep the todo when deletion is cancelled", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.clickDelete("Buy groceries");
    await driver.cancelDeletion();

    expect(driver.todoExists("Buy groceries")).toBe(true);
    expect(driver.isConfirmationDialogVisible()).toBe(false);
  });

  it("should delete a todo from a list with multiple items", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.addTodo("Walk the dog");
    await driver.toggleTodo("Walk the dog");

    await driver.clickDelete("Walk the dog");
    await driver.confirmDeletion();

    expect(driver.getTodoCount()).toBe(1);
    expect(driver.isTodoComplete("Buy groceries")).toBe(false);
  });
});

describe("Feature: Persist todos", () => {
  it("should persist todos across page reloads", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    driver.reload();

    expect(driver.getTodoCount()).toBe(1);
    expect(driver.isTodoComplete("Buy groceries")).toBe(false);
  });

  it("should persist completed status across page reloads", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.toggleTodo("Buy groceries");

    driver.reload();

    expect(driver.isTodoComplete("Buy groceries")).toBe(true);
    expect(driver.isInCompletedList("Buy groceries")).toBe(true);
  });

  it("should not persist deleted todos", async () => {
    driver.render();
    await driver.addTodo("Buy groceries");

    await driver.clickDelete("Buy groceries");
    await driver.confirmDeletion();
    driver.reload();

    expect(driver.todoExists("Buy groceries")).toBe(false);
  });
});

describe("Feature: Filter todos", () => {
  beforeEach(async () => {
    driver.render();
    await driver.addTodo("Buy groceries");
    await driver.addTodo("Walk the dog");
    await driver.addTodo("Clean house");
    await driver.toggleTodo("Walk the dog");
  });

  it("should filter by incomplete todos", async () => {
    await driver.filterBy("incomplete");

    expect(driver.getVisibleTodoCount()).toBe(2);
    expect(driver.todoIsVisible("Buy groceries")).toBe(true);
    expect(driver.todoIsVisible("Clean house")).toBe(true);
    expect(driver.todoIsVisible("Walk the dog")).toBe(false);
  });

  it("should filter by complete todos", async () => {
    await driver.filterBy("complete");

    expect(driver.getVisibleTodoCount()).toBe(1);
    expect(driver.todoIsVisible("Walk the dog")).toBe(true);
  });

  it("should show all todos", async () => {
    await driver.filterBy("all");

    expect(driver.getVisibleTodoCount()).toBe(3);
  });
});
