@regression @financial
Feature: Personal wallet
  Background:
    Given I am viewing "My Money"

  @smoke
  Scenario Outline: Posting <amount> as <type> changes available funds
    When I start a new transaction
    And I submit these details
      | Title    | Museum   |
      | Type     | <type>   |
      | Amount   | <amount> |
      | Category | Culture  |
    Then "Museum" shows "Culture · <entry>"
    And the summary reads "Bia · <balance> left from a €950.00 budget"

    Examples:
      | type    | amount | entry        | balance     |
      | expense | 0.01   | −€0.01       | €921.09     |
      | expense | 921.10 | −€921.10     | €0.00       |
      | expense | 921.11 | −€921.11     | -€0.01      |
      | income  | 100000 | +€100,000.00 | €100,921.10 |

  @negative
  Scenario Outline: Reject <reason> when correcting a fare
    When I edit "Regional train"
    And I submit "<amount>" as the "Amount"
    Then the "Amount" prevents saving
    When I abandon the changes
    Then "Regional train" shows "−€12.40"

    Examples:
      | amount    | reason          |
      |           | missing amount  |
      | 0         | zero            |
      | -1        | negative value  |
      | 1.005     | fractional cent |
      | 100000.01 | above the limit |

  Scenario: Reclassifying a debit as income credits both sides of the correction
    When I edit "Regional train"
    And I submit "income" as the "Type"
    Then "Regional train" shows "+€12.40"
    And the trip shows "€945.90 left"

  Scenario: Removing every transaction restores the budget
    When I delete "Regional train"
    And I delete "Pizza and lemonade"
    Then the trip shows "€950.00 left"
    And the trip shows "Add a transaction to get started."
