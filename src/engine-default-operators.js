'use strict'

import Operator from './operator'

function numberValidator (factValue) {
  return Number.parseFloat(factValue).toString() !== 'NaN'
}

const Operators = Object.freeze([
  new Operator('equal', (a, b) => a === b),
  new Operator('notEqual', (a, b) => a !== b),
  new Operator('in', (a, b) => b.indexOf(a) > -1),
  new Operator('notIn', (a, b) => b.indexOf(a) === -1),
  new Operator('contains', (a, b) => a.indexOf(b) > -1, Array.isArray),
  new Operator('doesNotContain', (a, b) => a.indexOf(b) === -1, Array.isArray),
  new Operator('lessThan', (a, b) => a < b, numberValidator),
  new Operator('lessThanInclusive', (a, b) => a <= b, numberValidator),
  new Operator('greaterThan', (a, b) => a > b, numberValidator),
  new Operator('greaterThanInclusive', (a, b) => a >= b, numberValidator)
])

export default Operators
