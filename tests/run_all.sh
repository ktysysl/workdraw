#!/bin/bash
# Tüm regresyon paketleri (Türkçe modda). Kullanım: cd tests && ./run_all.sh [app_tr.html]
# Önce: python3 ../src/build.py && WD_LANG=tr WD_OUTFILE=app_tr.html python3 make_test_app.py
APP=${1:-app_tr.html}; OUT=${WD_RES:-/tmp/wd-res}; mkdir -p $OUT; rm -f $OUT/*
LIST="t152/align t152/full t152/grid t152/grp t152/hd t152/hide t152/lbl t152/prev t170/run t170/menu t170/sheet t180/al t180/al3 t180/brand t180/d2 t180/d3 t180/hop t180/qr t180/qr2 t180/qr3 t180/qr4 t180/rc t180/run t180/run2 t180/run3 t180/run4 t180/run5 t180/smoke t180/tbl t180/tbl2 t180/tbl3 t180/tpl t240/wa1 t240/wa2 t240/wa3 t240/wa4 t240/wa5 t240/wa6 t240/wa7 t240/wa8 t250/pt1 t250/pt2 t250/pt3 t250/pt4 t260/scale t270/move t270/hatch t280/layers t290/cells t300/opacity t310/line t320/visio t330/perf t330/autosave t340/device t350/resize"
run(){ n=$(echo $1|tr / _); timeout 600 node $1.js $PWD/$APP > $OUT/$n.log 2>&1; echo "$? $1" >> $OUT/_status; }
export -f run; export APP OUT
echo $LIST | tr ' ' '\n' | xargs -P 2 -I{} bash -c 'run {}'
sort $OUT/_status | awk '{c[$1==0?"ok":"FAIL"]++; if($1!=0)print} END{print "ok",c["ok"],"fail",c["FAIL"]}'
