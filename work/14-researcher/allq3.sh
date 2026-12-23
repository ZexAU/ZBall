#!/bin/sh
# question 3, all ways, three jobs at once -> measured.txt with the sixteen moments; other set moves -> other.txt. Two at a time.
node measure.js abcde p9:4.5 4711,99,1234 full > /tmp/m1.txt & node measure.js abcde p8:3 4711,99,1234 full > /tmp/m2.txt & wait
node measure.js abcde m1:3 > /tmp/m3.txt & node other.js > other.txt & wait
cat /tmp/m1.txt /tmp/m2.txt /tmp/m3.txt > measured.txt
