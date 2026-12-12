import { describe, expect, it } from 'vitest'
import { add, clearRead, empty, summary, toggle, visible } from './reading-list'

describe('reading list', () => {
  it('adds trimmed titles and refuses blanks and duplicates', () => {
    let list = add(empty(), '  Dune ')
    list = add(list, '')
    list = add(list, 'dune')
    expect(list.items).toEqual([ { id: 1, title: 'Dune', read: false } ])
  })

  it('toggles an item and filters by status', () => {
    let list = add(add(empty(), 'Dune'), 'Emma')
    list = toggle(list, 1)
    expect(visible(list, 'read').map(item => item.title)).toEqual([ 'Dune' ])
    expect(visible(list, 'unread').map(item => item.title)).toEqual([ 'Emma' ])
    expect(visible(list, 'all')).toHaveLength(2)
  })

  it('summarizes what is left to read', () => {
    expect(summary(toggle(add(add(empty(), 'Dune'), 'Emma'), 2))).toBe('1 of 2 unread')
  })

  it('clears only read titles, and a cleared title can be added again with a new id', () => {
    let list = add(add(add(empty(), 'Dune'), 'Emma'), 'Ulysses')
    list = toggle(list, 2)
    const cleared = clearRead(list)
    expect(cleared.items.map(item => item.title)).toEqual([ 'Dune', 'Ulysses' ])
    expect(summary(cleared)).toBe('2 of 2 unread')
    const again = add(cleared, 'Emma')
    expect(again.items.at(-1)).toEqual({ id: 4, title: 'Emma', read: false })
  })
})
