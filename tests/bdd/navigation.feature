@regression
Feature: Find a trip section
  Background:
    Given I am viewing "Tickets"

  @smoke
  Scenario: Navigation identifies the current section
    When I navigate to "The Recap"
    Then only "The Recap" is marked current

  Scenario: Browser history returns to the ticket list
    When I navigate to "Pictures"
    And I go back
    Then I reach "Tickets"
    And "Fresh pasta workshop" shows "DEMO-042"

  Scenario: The brand returns to the overview
    When I follow the OURTRIP logo
    Then I reach "Home"

  @negative
  Scenario: An unknown address recovers to Home
    When I visit an unknown trip address
    Then I reach "Home"

  Scenario: Keyboard users can bypass navigation
    When I use the skip link
    Then the trip content is the navigation target
