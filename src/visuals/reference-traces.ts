// Hand-written memory traces (variables → values or → heap objects). A test runs each snippet and checks the
// final console output matches the last step, so the pictures can't drift from real JavaScript.
export type Val = { prim: string } | { ref: string };
export interface Frame { name: string; vars: [string, Val][] }
export interface Step { line: number; frames: Frame[]; heap: [string, string][]; log: string[]; note: string }
export interface Trace { title: string; code: string; steps: Step[] }

const p = (v: string): Val => ({ prim: v });
const r = (id: string): Val => ({ ref: id });
const g = (...vars: [string, Val][]): Frame => ({ name: 'global', vars });

export const traces: Record<string, Trace> = {
  'values-vs-references': {
    title: 'Values vs references',
    code: "let a = 5;\nlet b = a;\nb = 10;\nconst p = { name: 'Ana' };\nconst q = p;\nq.name = 'Bo';\nconsole.log(a, b, p.name);",
    steps: [
      { line: 1, frames: [g(['a', p('5')])], heap: [], log: [], note: 'a holds the number 5 directly. Numbers, strings and booleans are primitive values.' },
      { line: 2, frames: [g(['a', p('5')], ['b', p('5')])], heap: [], log: [], note: 'b = a COPIES the value. a and b are now independent.' },
      { line: 3, frames: [g(['a', p('5')], ['b', p('10')])], heap: [], log: [], note: 'Changing b leaves a untouched.' },
      { line: 4, frames: [g(['a', p('5')], ['b', p('10')], ['p', r('obj1')])], heap: [['obj1', "{ name: 'Ana' }"]], log: [], note: 'An object lives in the heap; p holds a REFERENCE (an arrow) to it.' },
      { line: 5, frames: [g(['a', p('5')], ['b', p('10')], ['p', r('obj1')], ['q', r('obj1')])], heap: [['obj1', "{ name: 'Ana' }"]], log: [], note: 'q = p copies the ARROW, not the object. Both point at the same object.' },
      { line: 6, frames: [g(['a', p('5')], ['b', p('10')], ['p', r('obj1')], ['q', r('obj1')])], heap: [['obj1', "{ name: 'Bo' }"]], log: [], note: "Changing the object through q is visible through p too: there's only one object." },
      { line: 7, frames: [g(['a', p('5')], ['b', p('10')], ['p', r('obj1')], ['q', r('obj1')])], heap: [['obj1', "{ name: 'Bo' }"]], log: ['5 10 Bo'], note: 'Logs 5 10 Bo. (const stops reassigning p, not changing the object inside.)' },
    ],
  },
  'array-copies': {
    title: 'Copying arrays',
    code: "const list = [1, 2];\nconst copy = [...list];\nconst same = list;\nsame.push(3);\nconsole.log(list.length, copy.length);",
    steps: [
      { line: 1, frames: [g(['list', r('arr1')])], heap: [['arr1', '[1, 2]']], log: [], note: 'Arrays are objects: list points to an array in the heap.' },
      { line: 2, frames: [g(['list', r('arr1')], ['copy', r('arr2')])], heap: [['arr1', '[1, 2]'], ['arr2', '[1, 2]']], log: [], note: 'Spread [...list] builds a NEW array with the same items.' },
      { line: 3, frames: [g(['list', r('arr1')], ['copy', r('arr2')], ['same', r('arr1')])], heap: [['arr1', '[1, 2]'], ['arr2', '[1, 2]']], log: [], note: 'same = list just shares the arrow to the original.' },
      { line: 4, frames: [g(['list', r('arr1')], ['copy', r('arr2')], ['same', r('arr1')])], heap: [['arr1', '[1, 2, 3]'], ['arr2', '[1, 2]']], log: [], note: 'push mutates the shared array; the copy is unaffected.' },
      { line: 5, frames: [g(['list', r('arr1')], ['copy', r('arr2')], ['same', r('arr1')])], heap: [['arr1', '[1, 2, 3]'], ['arr2', '[1, 2]']], log: ['3 2'], note: 'Logs 3 2.' },
    ],
  },
  'function-call': {
    title: 'Calling a function',
    code: "function addTax(price) {\n  const tax = price * 0.2;\n  return price + tax;\n}\nconst total = addTax(50);\nconsole.log(total);",
    steps: [
      { line: 1, frames: [g(['addTax', p('ƒ')])], heap: [], log: [], note: 'Declaring a function stores it; nothing inside runs yet.' },
      { line: 5, frames: [g(['addTax', p('ƒ')], ['total', p('(not yet)')]), { name: 'addTax(50)', vars: [['price', p('50')]] }], heap: [], log: [], note: 'Calling addTax(50) pushes a new FRAME. The argument 50 becomes the parameter price.' },
      { line: 2, frames: [g(['addTax', p('ƒ')], ['total', p('(not yet)')]), { name: 'addTax(50)', vars: [['price', p('50')], ['tax', p('10')]] }], heap: [], log: [], note: 'tax is a local variable: it exists only inside this call.' },
      { line: 3, frames: [g(['addTax', p('ƒ')], ['total', p('(not yet)')]), { name: 'addTax(50)', vars: [['price', p('50')], ['tax', p('10')]] }], heap: [], log: [], note: 'return hands 60 back to the caller…' },
      { line: 5, frames: [g(['addTax', p('ƒ')], ['total', p('60')])], heap: [], log: [], note: '…the frame is popped (price and tax are gone) and total receives 60.' },
      { line: 6, frames: [g(['addTax', p('ƒ')], ['total', p('60')])], heap: [], log: ['60'], note: 'Logs 60.' },
    ],
  },
};
