#!/bin/sh
# the search of the whole index: 106 is 141 again, 77 is 139, 78 is 102, 84 is 74, 85 is 117, 90 is 121, 91 is 105 (same recordings under two numbers)
LEG=0.9469 SIXTY=33,34,74,84,75,77,139,87,88,89,141,106,143 python3 scan_events.py "$1" "$2" > events.tsv
