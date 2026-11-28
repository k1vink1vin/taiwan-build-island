#!/bin/sh
# 發布前執行：更新 JS/CSS 的版本號，讓瀏覽器載入最新檔案
V=$(date +%Y%m%d%H%M)
sed -i.bak -E "s#src=\"js/main.js(\?v=[0-9a-z]+)?\"#src=\"js/main.js?v=$V\"#; s#href=\"style.css(\?v=[0-9a-z]+)?\"#href=\"style.css?v=$V\"#" index.html
sed -i.bak -E "s#from './data.js(\?v=[0-9a-z]+)?'#from './data.js?v=$V'#; s#from './models.js(\?v=[0-9a-z]+)?'#from './models.js?v=$V'#" js/main.js
rm -f index.html.bak js/main.js.bak
echo "version $V"
