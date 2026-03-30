import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoApp } from "./src/TodoApp";

export type FilterMode = "all" | "complete" | "incomplete";

const FILTER_LABELS: Record<FilterMode, string> = {
  all: "All",
  incomplete: "Active",
  complete: "Completed",
};

export class TodoAppDriver {
  private user = userEvent.setup();

  render(): void {
    render(<TodoApp />);
  }

  teardown(): void {
    cleanup();
    localStorage.clear();
  }

  reload(): void {
    cleanup();
    render(<TodoApp />);
  }

  async addTodo(title: string) {
    const input = screen.getByPlaceholderText("What needs to be done?");
    await this.user.clear(input);
    await this.user.type(input, title);
    await this.user.click(screen.getByRole("button", { name: "Add" }));
  }

  async toggleTodo(title: string) {
    const checkbox = screen.getByRole("checkbox", {
      name: new RegExp(`Mark "${title}"`),
    });
    await this.user.click(checkbox);
  }

  async editTodo(currentTitle: string, newTitle: string) {
    const span = screen.getByText(currentTitle);
    await this.user.dblClick(span);
    const editInput = screen.getByRole("textbox", { name: "Edit todo" });
    await this.user.clear(editInput);
    await this.user.type(editInput, newTitle);
    await this.user.keyboard("{Enter}");
  }

  async clickDelete(title: string) {
    const btn = screen.getByRole("button", { name: `Delete "${title}"` });
    await this.user.click(btn);
  }

  async confirmDeletion() {
    const dialog = screen.getByRole("dialog");
    const btn = within(dialog).getByRole("button", { name: "Confirm" });
    await this.user.click(btn);
  }

  async cancelDeletion() {
    const dialog = screen.getByRole("dialog");
    const btn = within(dialog).getByRole("button", { name: "Cancel" });
    await this.user.click(btn);
  }

  isConfirmationDialogVisible(): boolean {
    return screen.queryByRole("dialog") !== null;
  }

  async filterBy(mode: FilterMode) {
    const btn = screen.getByRole("button", { name: FILTER_LABELS[mode] });
    await this.user.click(btn);
  }

  getTodoCount(): number {
    return screen.queryAllByTestId("todo-item").length;
  }

  getVisibleTodoCount(): number {
    return screen.queryAllByTestId("todo-item").length;
  }

  todoExists(title: string): boolean {
    return screen.queryByText(title) !== null;
  }

  todoIsVisible(title: string): boolean {
    return screen.queryByText(title) !== null;
  }

  isTodoComplete(title: string): boolean {
    const checkbox = screen.getByRole("checkbox", {
      name: new RegExp(`Mark "${title}"`),
    }) as HTMLInputElement;
    return checkbox.checked;
  }

  isInMainList(title: string): boolean {
    const mainList = screen.queryByTestId("main-list");
    if (!mainList) return false;
    return within(mainList).queryByText(title) !== null;
  }

  isInCompletedList(title: string): boolean {
    const completedList = screen.queryByTestId("completed-list");
    if (!completedList) return false;
    return within(completedList).queryByText(title) !== null;
  }

  getMainListCount(): number {
    const mainList = screen.queryByTestId("main-list");
    if (!mainList) return 0;
    return within(mainList).queryAllByTestId("todo-item").length;
  }

  getCompletedListCount(): number {
    const completedList = screen.queryByTestId("completed-list");
    if (!completedList) return 0;
    return within(completedList).queryAllByTestId("todo-item").length;
  }

  isConfettiVisible(): boolean {
    return screen.queryByTestId("confetti") !== null;
  }

  isReverseConfettiVisible(): boolean {
    return screen.queryByTestId("reverse-confetti") !== null;
  }

  isUndoToastVisible(): boolean {
    return screen.queryByTestId("undo-toast") !== null;
  }

  getUndoToastMessage(): string {
    return screen.getByTestId("undo-toast-message").textContent ?? "";
  }

  async clickUndo() {
    const toast = screen.getByTestId("undo-toast");
    const btn = within(toast).getByRole("button", { name: "Undo" });
    await this.user.click(btn);
  }

  async dismissUndoToast() {
    const toast = screen.getByTestId("undo-toast");
    const btn = within(toast).getByRole("button", { name: "Dismiss" });
    await this.user.click(btn);
  }
}
