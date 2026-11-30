## Requirement
Create a new component called "Cluster View" the follows the following requirements
### Navigation and Access
1. Create a nav for it in the header right after the "Vault View"
### API
1. Use the API "/api/secret/k8scatalog" to get data. Data format can be infered from the sample.json file. All data is returned on the first call and there are no paging requirements
2. Create a hierarchical data structure from the api call that groups all items by namespace. Also create a issue summary at the namespace level just like the Vault View
### Render
Render similar to the "Vault View" functionality.
1. Show the top level (namespace) in a tabular format initially. Also show the consolidated content and issue summary at the root folder level
2. Let the user drill down to items within a specific namespace. Show details per row for each item at the current level
3. Show breadcrumbs that show at which level of hierarchy you are. Let the user click on the breadcrumbs to move up to a higher level
3. On clicking on the final detailed row, show the certificate details and issues again just like the Vault View

## Unit Tests
1. Every UI component will have a unit test
2. Each unit test will be simple. No nested tests. Given a single set of setup create a single test with multiple asserts.
3. Combine multiple tests in one when possible
4. Strive for simplicity, not maximum coverage