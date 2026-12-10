// Stack: Last In, First Out (LIFO).
// Each peg in the game is one Stack of disk numbers (1 = smallest).
// Every operation below is O(1): it only touches the end of the array.
export class Stack {
  constructor() {
    this.items = []; // bottom of the peg is items[0], top is the last item
  }

  // Put an item on top.
  push(item) {
    this.items.push(item);
  }

  // Remove the top item and return it. Throws if the stack is empty.
  pop() {
    if (this.isEmpty()) throw new Error('Stack is empty');
    return this.items.pop();
  }

  // Look at the top item without removing it. Throws if the stack is empty.
  peek() {
    if (this.isEmpty()) throw new Error('Stack is empty');
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  // A copy of the items, bottom to top, e.g. [3, 2, 1].
  // A copy, so screen code can never change the real stack by accident.
  toArray() {
    return [...this.items];
  }
}
