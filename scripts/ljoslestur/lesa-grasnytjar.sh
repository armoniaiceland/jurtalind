#!/bin/bash
# Ljóslestur Grasnytja með frak2021 (UB Mannheim). Úttak: texti2/g-NNN.txt
B=${BAEKUR_VINNA:?Settu BAEKUR_VINNA á vinnumöppu með pdf/Grasnytjar.pdf}
T=${TESSDATA:-$B/tessdata}
mkdir -p $B/texti2 $B/myndir2
sida() {
  n=$(printf %03d $1)
  [ -s $B/texti2/g-$n.txt ] && return
  pdftoppm -f $1 -l $1 -r 300 -gray -png -singlefile $B/pdf/Grasnytjar.pdf $B/myndir2/g-$n
  OMP_THREAD_LIMIT=1 tesseract $B/myndir2/g-$n.png $B/texti2/g-$n --tessdata-dir $T -l frak2021 >/dev/null 2>&1
  rm -f $B/myndir2/g-$n.png
}
export -f sida; export B T
seq 1 305 | xargs -P $(nproc) -I{} bash -c 'sida {}'
echo lokid
