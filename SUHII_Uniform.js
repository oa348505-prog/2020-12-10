var assetPath = 'your_project_id';
var years = [2020, 2021, 2022, 2023, 2024];
var origSuffix = '_Original_SUHI';
var nadirSuffix = '_Nadir_SUHI';

var cityConfigs = {
  'Shanghai': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([121.4737, 31.2304])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry().simplify(100),
  'Tokyo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([139.767, 35.681])).filter(ee.Filter.eq('ADM0_NAME', 'Japan')).first().geometry().intersection(ee.Geometry.Rectangle([138.8, 35.4, 140.0, 36.0])).simplify(100),
  'London': ee.Geometry.Polygon([[[-0.11, 51.66], [-0.24, 51.66], [-0.35, 51.60], [-0.48, 51.56], [-0.51, 51.46], [-0.42, 51.35], [-0.30, 51.30], [-0.15, 51.28], [0.05, 51.28], [0.15, 51.34], [0.33, 51.48], [0.28, 51.58], [0.18, 51.66], [0.03, 51.69]]], null, false),
  'Lima': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Peru'), ee.Filter.eq('ADM1_NAME', 'Lima'), ee.Filter.eq('ADM2_NAME', 'Lima'))).geometry().simplify(100),
  'Beijing': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([116.4074, 39.9042])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry().simplify(100),
  'SaoPaulo': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM1_NAME', 'Sao Paulo'), ee.Filter.eq('ADM2_NAME', 'Sao Paulo'))).geometry().simplify(100),
  'SaintPetersburg': ee.FeatureCollection("WM/geoLab/geoBoundaries/600/ADM1").filter(ee.Filter.eq('shapeGroup', 'RUS')).filterBounds(ee.Geometry.Point([30.3158, 59.9343])).first().geometry().simplify(100),
  'Melbourne': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([144.9631, -37.8136])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry().simplify(100),
  'MexicoCity': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Mexico')).filter(ee.Filter.or(ee.Filter.eq('ADM1_NAME', 'Distrito Federal'), ee.Filter.eq('ADM1_NAME', 'Ciudad de Mexico'))).geometry().simplify(100),
  'Toronto': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([-79.3871, 43.6426])).filter(ee.Filter.eq('ADM0_NAME', 'Canada')).first().geometry().simplify(100),
  'Stockholm': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Sweden'), ee.Filter.stringContains('ADM2_NAME', 'Stockholm'))).geometry().simplify(100),
  'Paris': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'France'), ee.Filter.eq('ADM2_NAME', 'Paris'))).geometry().simplify(100),
  'BuenosAires': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Argentina')).filterBounds(ee.Geometry.Point([-58.44, -34.61])).map(function(f) { return f.set('area', f.geometry().area()); }).sort('area').first().geometry().simplify(100),
  'CapeTown': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([18.4241, -33.9249])).filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).first().geometry().simplify(100),
  'Cairo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([31.2357, 30.0444])).filter(ee.Filter.eq('ADM0_NAME', 'Egypt')).first().geometry().simplify(100),
  'Singapore': ee.FeatureCollection("FAO/GAUL/2015/level0").filter(ee.Filter.eq('ADM0_NAME', 'Singapore')).geometry().simplify(100),
  'NewDelhi': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'India'), ee.Filter.eq('ADM1_NAME', 'Delhi'))).geometry().simplify(100),
  'LosAngeles': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.and(ee.Filter.eq('STATEFP', '06'), ee.Filter.eq('NAME', 'Los Angeles'))).geometry().simplify(100),
  'Johannesburg': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).filter(ee.Filter.eq('ADM1_NAME', 'Gauteng')).filter(ee.Filter.stringContains('ADM2_NAME', 'Johannesburg')).geometry().simplify(100),
  'NewYork': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.eq('STATEFP', '36')).filter(ee.Filter.inList('NAME', ['New York', 'Kings', 'Queens', 'Bronx', 'Richmond'])).geometry().simplify(100),
  'Darwin': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([130.8456, -12.4634])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry().simplify(100),
  'Dubai': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'United Arab Emirates'), ee.Filter.eq('ADM1_NAME', 'Dubai'))).geometry().simplify(100),
  'Athens': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Greece'), ee.Filter.eq('ADM1_NAME', 'Attiki'))).geometry().simplify(100),
  'Jakarta': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([106.827, -6.175])).filter(ee.Filter.eq('ADM0_NAME', 'Indonesia')).first().geometry().intersection(ee.Geometry.Rectangle([106.60, -6.40, 107.00, -6.00])).simplify(100)
};

function extractDates(bandNames) {
  return ee.List(bandNames).map(function(bn) {
    return ee.String(bn).match('20[0-9]{2}_[0-9]{2}_[0-9]{2}').cat(ee.List([''])).get(0);
  }).removeAll(['']).distinct();
}

var cities = Object.keys(cityConfigs);
var taskCount = 0;

cities.forEach(function(city) {
  var roi = cityConfigs[city];

  years.forEach(function(year) {
    var outputName = city + '_' + year + '_SUHI_SIM_UNIFORM';
    var suhiOrig = ee.Image(assetPath + city + '_' + year + origSuffix);
    var suhiNadir = ee.Image(assetPath + city + '_' + year + nadirSuffix);

    var origDates = extractDates(suhiOrig.bandNames());
    var nadirDates = extractDates(suhiNadir.bandNames());
    var commonDates = origDates.filter(ee.Filter.inList('item', nadirDates)).sort();

    var origRegex = commonDates.map(function(d) { return ee.String('.*').cat(d).cat('.*'); });
    var nadirRegex = commonDates.map(function(d) { return ee.String('.*').cat(d).cat('.*'); });
    var outBandNames = commonDates.map(function(d) { return ee.String('SUHI_').cat(d).cat('_LST_Day_1km'); });

    var origAligned = suhiOrig.select(origRegex).rename(outBandNames);
    var nadirAligned = suhiNadir.select(nadirRegex).rename(outBandNames);

    var commonMask = origAligned.mask().and(nadirAligned.mask());
    var diffImg = nadirAligned.subtract(origAligned).updateMask(commonMask);

    var cDict = diffImg.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: roi,
      scale: 1000,
      maxPixels: 1e13,
      tileScale: 4
    });

    var cConstImg = cDict.toImage(outBandNames).toDouble();

    var result = origAligned
      .add(cConstImg)
      .updateMask(commonMask)
      .toDouble()
      .clip(roi)
      .set({
        city: city,
        year: year,
        method: 'Original_SUHI_plus_daily_mean_delta_SUHII',
        missing_C: 'masked'
      });

    Export.image.toAsset({
      image: result,
      description: outputName,
      assetId: assetPath + outputName,
      region: roi,
      scale: 1000,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });

    taskCount++;
  });
});

print('在 Tasks 中启动导出。');