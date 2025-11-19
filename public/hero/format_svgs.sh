for i in {base,substrate,fluoride}
do
  cd $i
  for i in *.svg ; do blubb=$( grep -v rect $i ) ; echo "$blubb" > $i ; done
  for i in *.svg ; do inkscape $i -D --export-overwrite ; done
  cd ..
done
