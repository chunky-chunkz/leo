@echo off
echo Inserting test coach with ID 37 into the database...

REM Navigate to the scripts directory
cd %~dp0..\backend\src\scripts

REM Execute the SQL script using mysql command line
echo Running SQL script...
mysql -h localhost -u root -p leo-db < insert-test-coach.sql

echo Done! Coach with ID 37 should now be available for testing.
echo You can now try assigning this coach to a student.
pause
