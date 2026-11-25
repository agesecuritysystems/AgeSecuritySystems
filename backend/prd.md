note:
1. A critical security rule: never trust the AI model to decide whether a user is authorized.
   Your backend must verify permissions before fetching or modifying any data
2. introduce connection pooling when deployment and traffic requirements justify it.

   