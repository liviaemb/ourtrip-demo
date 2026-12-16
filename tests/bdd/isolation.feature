@security @regression
Feature: Isolate the public demo
  Background:
    Given I am viewing "Tickets"

  @attachments
  Scenario: Storing a pass and opening the album stays local
    When I attach "synthetic-wallet.pdf" to "Fresh pasta workshop"
    And I navigate to "Pictures"
    And I attach "sample.jpg" to "A walk along the bay"
    Then no backend or external web requests were made

  Scenario: A separate visitor starts with both passes
    When I delete "Fresh pasta workshop"
    Then a fresh browser still has the workshop pass

  Scenario: Reset preserves unrelated browser preferences
    Given another application has saved a preference
    When I delete "Fresh pasta workshop"
    And I reset the portfolio
    Then "Fresh pasta workshop" shows "DEMO-042"
    And the unrelated preference is unchanged

  @persistence
  Scenario: Pass details display markup literally after reload
    When I edit "Fresh pasta workshop"
    And I submit "<strong>Sample</strong>" as the "Details"
    And I reload the trip
    Then "Fresh pasta workshop" shows "<strong>Sample</strong>"
