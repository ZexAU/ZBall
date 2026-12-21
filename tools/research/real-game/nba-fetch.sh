#!/bin/sh
# nba-fetch.sh: fetch NBA.com tracking tables (2025-26 regular season, per game, all 30 teams) into nba/*.json
mkdir -p nba
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
S='Season=2025-26&SeasonType=Regular%20Season&LeagueID=00&PerMode=PerGame'
get() { curl -s --http1.1 --compressed -m 40 -o "nba/$1.json" -w "$1 %{http_code}\n" "https://stats.nba.com/stats/$2" -H "User-Agent: $UA" -H 'Referer: https://www.nba.com/' -H 'Origin: https://www.nba.com' -H 'Accept: application/json, text/plain, */*' -H 'Accept-Language: en-US,en;q=0.9' -H 'Connection: keep-alive'; }
get hustle "leaguehustlestatsteam?$S"
for M in Passing Possessions Drives CatchShoot PullUpShot Defense Rebounding ElbowTouch PostTouch PaintTouch SpeedDistance; do
  get "pt_$M" "leaguedashptstats?$S&PlayerOrTeam=Team&PtMeasureType=$M&College=&Conference=&Country=&DateFrom=&DateTo=&Division=&DraftPick=&DraftYear=&GameScope=&Height=&LastNGames=0&Location=&Month=0&OpponentTeamID=0&Outcome=&PORound=0&PlayerExperience=&PlayerPosition=&SeasonSegment=&StarterBench=&TeamID=0&VsConference=&VsDivision=&Weight="
done
for D in '0-2%20Feet%20-%20Very%20Tight' '2-4%20Feet%20-%20Tight' '4-6%20Feet%20-%20Open' '6%2B%20Feet%20-%20Wide%20Open'; do
  N=$(echo "$D" | cut -c1-3 | tr -dc '0-9')
  get "def_$N" "leaguedashteamptshot?$S&CloseDefDistRange=$D&DateFrom=&DateTo=&GameSegment=&LastNGames=0&Location=&Month=0&OpponentTeamID=0&Outcome=&PORound=0&Period=0&SeasonSegment=&TeamID=0&VsConference=&VsDivision=&DribbleRange=&GeneralRange=&ShotClockRange=&ShotDistRange=&TouchTimeRange=&Conference=&Division=&GameScope="
done
for G in 'Catch%20and%20Shoot' 'Pullups' 'Less%20Than%2010%20ft'; do
  get "gen_$(echo $G | cut -c1-5 | tr -dc 'A-Za-z')" "leaguedashteamptshot?$S&GeneralRange=$G&CloseDefDistRange=&DateFrom=&DateTo=&GameSegment=&LastNGames=0&Location=&Month=0&OpponentTeamID=0&Outcome=&PORound=0&Period=0&SeasonSegment=&TeamID=0&VsConference=&VsDivision=&DribbleRange=&ShotClockRange=&ShotDistRange=&TouchTimeRange=&Conference=&Division=&GameScope="
done
get synergy_trans "synergyplaytypes?LeagueID=00&PerMode=Totals&PlayType=Transition&PlayerOrTeam=T&SeasonType=Regular%20Season&SeasonYear=2025-26&TypeGrouping=offensive"
for MT in Advanced Misc; do
  get "team_$MT" "leaguedashteamstats?$S&MeasureType=$MT&PaceAdjust=N&PlusMinus=N&Rank=N&Period=0&LastNGames=0&Month=0&OpponentTeamID=0&TeamID=0&Conference=&DateFrom=&DateTo=&Division=&GameScope=&GameSegment=&Location=&Outcome=&PORound=0&PlayerExperience=&PlayerPosition=&SeasonSegment=&ShotClockRange=&StarterBench=&TwoWay=0&VsConference=&VsDivision="
done
