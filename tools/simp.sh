set -e
cd /workspace/gs3d-src
GOODS="bleach_bottle can_rusted long_life_food multi_cleaner_bottle plastic_bottle_gallon russian_food_cans_01 small_oil_can_01"
for d in ph/models/*/; do m=$(basename $d)
  case " $GOODS " in *" $m "*) rh=0.08; eh=0.01; rl=0.04; el=0.02;; *) rh=0.5; eh=0.002; rl=0.2; el=0.01;; esac
  for q in hi lo; do
    if [ $q = hi ]; then r=$rh; e=$eh; ts=1024; else r=$rl; e=$el; ts=256; fi
    npx gltf-transform weld $d/$m.gltf /tmp/w_$m.glb >/dev/null 2>&1
    npx gltf-transform simplify /tmp/w_$m.glb /tmp/s_$m.glb --ratio $r --error $e >/dev/null 2>&1
    npx gltf-transform optimize /tmp/s_$m.glb /workspace/grave-shift-3d/assets/models/$q/$m.glb --texture-compress webp --texture-size $ts --compress meshopt --simplify false >/dev/null 2>&1 || echo FAIL $q $m
  done
  echo done $m
done
echo ALLDONE
