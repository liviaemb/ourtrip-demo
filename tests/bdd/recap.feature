@regression
Feature: Trip recap
  Scenario: Removing a stop updates the highlights
    Given I am viewing "The Route"
    When I delete "Pizza in the old town"
    And I navigate to "The Recap"
    Then the summary reads "3 stops · 2 photos · €28.90 spent by Bia"
    And "Pizza in the old town" is missing

  Scenario: Removing a scene updates the album count and retains the other credit
    Given I am viewing "Pictures"
    When I delete "First glimpse from the boat"
    And I navigate to "The Recap"
    Then the summary reads "4 stops · 1 photos · €28.90 spent by Bia"
    And the only recap image credits "Nina · 2027-06-14"

  @financial
  Scenario: Income increases available funds without counting as spending
    Given I am viewing "My Money"
    When I edit "Pizza and lemonade"
    And I submit "income" as the "Type"
    And I navigate to "The Recap"
    Then the trip shows "€12.40 spent by Bia"
    And the trip shows "€954.10 left"

  Scenario: Shared expenses are separate from personal spending
    Given I am viewing "Split It"
    When I delete "Airport taxi"
    And I navigate to "The Recap"
    Then the trip shows "1 shared expenses"
    And the trip shows "€28.90 spent by Bia"

  @attachments
  Scenario: Recap shows local photos without file editing controls
    Given I am viewing "Pictures"
    When I attach "sample.png" to "A walk along the bay"
    And I navigate to "The Recap"
    Then the recap displays "sample.png" read only
