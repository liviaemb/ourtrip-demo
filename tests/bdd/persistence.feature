@regression @persistence
Feature: Local trip history
  @financial
  Scenario: A corrected fare survives reopening Home
    Given I am viewing "My Money"
    When I edit "Regional train"
    And I submit "12.41" as the "Amount"
    And I reload the trip
    And I navigate to "Home"
    Then the trip shows "€921.09 left"

  @financial
  Scenario: Reload preserves the uneven taxi split
    Given I am viewing "Split It"
    When I edit "Airport taxi"
    And I submit "10.01" as the "Amount"
    And I reload the trip
    Then "Airport taxi" shows "Nina paid €10.01"
    And "Airport taxi" shows "Nina · €3.33"

  Scenario: Saving a ticket retains earlier itinerary changes
    Given I am viewing "The Route"
    When I delete "Fresh pasta workshop"
    And I navigate to "Tickets"
    And I edit "Fresh pasta workshop"
    And I submit "Cooking" as the "Category"
    And I reload the trip
    Then "Fresh pasta workshop" shows "Cooking"
    When I navigate to "The Route"
    Then "Fresh pasta workshop" is missing

  @negative
  Scenario: An unreadable snapshot falls back to sample data
    Given I am viewing "Bookings"
    When I delete "The Blue Oar"
    And the saved trip becomes unreadable
    And I reload the trip
    Then "The Blue Oar" shows "Dining · Confirmed"

  @negative
  Scenario: Failed storage warns about session-only changes
    Given I am viewing "Tickets"
    And the browser refuses trip writes
    When I delete "Fresh pasta workshop"
    Then the warning mentions "Changes may be lost on reload"
    When I reload the trip
    Then "Fresh pasta workshop" shows "DEMO-042"

  Scenario: Reset removes edits from multiple sections across reload
    Given I am viewing "Bookings"
    When I delete "The Blue Oar"
    And I navigate to "Pictures"
    And I delete "A walk along the bay"
    And I reset the portfolio
    Then "A walk along the bay" shows "Sorrento"
    When I reload the trip
    And I navigate to "Bookings"
    Then "The Blue Oar" shows "Dining"
