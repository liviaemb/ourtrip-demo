@regression
Feature: Manage passes
  Background:
    Given I am viewing "Tickets"

  Scenario: Add a pass and trim surrounding spaces
    When I start a new ticket
    And I submit these details
      | Title    | Museum    |
      | Category | Admission |
      | Details  | DEMO-101  |
    Then "Museum" shows "DEMO-101"
    When I edit "Museum"
    And I submit "  Gallery entry  " as the "Title"
    Then "Gallery entry" shows "Admission"
    When I navigate to "Home"
    Then the overview counts 3 "Tickets"

  Scenario: Cancel a change of departure pier
    When I edit "Sorrento to Positano"
    And I draft "Pier 6" as the "Details"
    And I abandon the changes
    Then "Sorrento to Positano" shows "Pier 3"

  Scenario: Deleting the last pass invites a new one
    When I delete "Sorrento to Positano"
    And I delete "Fresh pasta workshop"
    Then the trip shows "Add a ticket to get started."

  @negative
  Scenario: A whitespace-only category cannot replace an activity
    When I edit "Fresh pasta workshop"
    And I submit "   " as the "Category"
    Then the "Category" prevents saving

  Scenario: A long ticket title stops at eighty characters
    When I edit "Fresh pasta workshop"
    And I submit a title of 81 letters
    Then the saved ticket title has 80 letters
