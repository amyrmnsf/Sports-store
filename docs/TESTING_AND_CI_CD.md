# Activity 5 — Test Cases and CI/CD Pipeline

## 1. Test Cases

The following five test cases are designed for the Sports Store REST API. They cover successful requests, input validation, duplicate data, and not-found handling.

| ID | Scenario | Method and Endpoint | Test Input / Precondition | Expected Result |
|---|---|---|---|---|
| TC-01 | Retrieve all users successfully | GET `/api/v1/users` | Send a request while the API is running. | HTTP 200; response is a JSON array containing the available users. |
| TC-02 | Create a user with valid information | POST `/api/v1/users` | `{"fullName":"Alex Morgan","email":"alex@example.com","role":"customer"}` | HTTP 201; the response contains the created user with a generated ID and `isActive: true`. |
| TC-03 | Reject an invalid email address | POST `/api/v1/users` | `{"fullName":"Alex Morgan","email":"invalid-email"}` | HTTP 400; error code is `INVALID_USER_INPUT`; no user is created. |
| TC-04 | Reject a duplicate email address | POST `/api/v1/users` | First create a user, then submit another user with the same email (case-insensitive). | HTTP 409; error code is `EMAIL_ALREADY_EXISTS`; the duplicate user is not created. |
| TC-05 | Reject a task assigned to a non-existing user | POST `/api/v1/tasks` | `{"title":"Review basketball stock","assignedTo":99999}`, where user ID 99999 does not exist. | HTTP 400; error code is `INVALID_ASSIGNEE`; no task is created. |

### Test Execution Notes

- These are designed test cases, not a report of completed test execution.
- The API currently stores data in memory. Restarting the backend resets the sample data, so tests that create records should use a fresh run or unique test data.
- The current backend package does not yet include an automated test script or test framework.

## 2. Conceptual CI/CD Pipeline

The following pipeline describes a proposed workflow for validating and delivering the Sports Store backend whenever code is pushed or a pull request is opened.

```text
Developer Push / Pull Request
             |
             v
       Source Checkout
             |
             v
     Setup Node.js 22
             |
             v
     Install Dependencies
             |
             v
       Run Automated Tests
             |
        Pass / Fail
             |
             v
       Build Docker Image
             |
             v
    Deploy to Test Environment
             |
             v
       Smoke Test API
             |
             v
       Approval for Release
             |
             v
       Deploy to Production
```

### Pipeline Stages

1. **Source Checkout:** Retrieve the latest repository code from GitHub.
2. **Environment Setup:** Prepare the Node.js 22 environment.
3. **Dependency Installation:** Install backend dependencies from the package manifest and lockfile, when available.
4. **Automated Testing:** Run the implemented test suite and stop the pipeline if a test fails.
5. **Docker Build:** Build the backend image using `backend/Dockerfile`.
6. **Test Deployment:** Run the image in a test environment.
7. **Smoke Testing:** Check that the API starts and its main endpoints respond as expected.
8. **Release:** Deploy to production after the required approval.

## 3. Current Implementation Status

This activity delivers the five test designs and the conceptual CI/CD workflow as documentation. The pipeline is not configured in GitHub Actions or another CI/CD service, and the test cases have not yet been automated or executed.
