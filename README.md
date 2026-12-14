# Kislap Works

Small tools and runnable notes for people who work with order exports, invoices and import jobs. This project uses AI assistance for code and writing. The public examples use fictional data.

### Why did six orders become nine rows?

If an ID appears twice in the order file and twice in the shipment log, a join produces four pairs for that ID. Summing the order amounts after the join can overstate the total.

[CSV Join Check](https://github.com/kislapworks/csv-join-check) predicts the result before you join the files. In the built-in example, one ID adds one row and another adds two. Open the example to see which source records are responsible.

[Run the example](https://csv-join-check.deed.page/) · [Read the tests](https://github.com/kislapworks/csv-join-check/blob/main/join.test.cjs) · [Save a copy for offline use](https://raw.githubusercontent.com/kislapworks/csv-join-check/main/index.html)

### Two more checks you can run

- [What happens if an import runs twice?](https://kislapworks.deed.page/retry.html) Try a replay, then change an amount on the same order. The Python example uses SQLite.
- [Can the invoice total be right while the rows are wrong?](https://kislapworks.deed.page/rows.html) Compare individual lines with a reference table and see what a total alone misses.

For a custom file check or a technical tutorial, [contact Kislap Works](https://kislapworks.deed.page/). Start with column names and invented rows. Keep customer files and account details out of public issues.
