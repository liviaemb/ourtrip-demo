@regression
Feature: Plan the route
  Background:
    Given I am viewing "The Route"

  @smoke
  Scenario: Insert a stop between the first two visits
    When I start a new stop
    And I submit these details
      | Title | Ruins      |
      | City  | Pompeii    |
      | Notes | Take water |
      | Date  | 2027-06-13 |
    Then the stops in travel order are "Pizza in the old town, Ruins, Marina Grande at sunset, Fornillo beach picnic, Fresh pasta workshop"
    And "Ruins" shows "Take water"

  Scenario: Move the final workshop to arrival day after the existing visit
    When I edit "Fresh pasta workshop"
    And I submit "2027-06-12" as the "Date"
    Then the stops in travel order are "Pizza in the old town, Fresh pasta workshop, Marina Grande at sunset, Fornillo beach picnic"

  @negative
  Scenario Outline: Reject a stop with invalid <field> (<reason>)
    When I edit "Fornillo beach picnic"
    And I submit "<value>" as the "<field>"
    Then the "<field>" prevents saving

    Examples:
      | field | value      | reason        |
      | Date  | 2027-06-11 | before trip   |
      | Date  | 2027-06-20 | after trip    |
      | City  |            | missing city  |
      | Notes |            | missing notes |

  Scenario: Two visits to Naples count as one destination
    When I edit "Fresh pasta workshop"
    And I submit "Naples" as the "City"
    And I navigate to "Home"
    Then the overview counts 3 "Destinations"
