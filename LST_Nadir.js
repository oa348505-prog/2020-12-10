var cityConfigs = {
  'Shanghai': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([121.4737, 31.2304])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'Tokyo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([139.767, 35.681])).filter(ee.Filter.eq('ADM0_NAME', 'Japan')).first().geometry().intersection(ee.Geometry.Rectangle([138.8, 35.4, 140.0, 36.0])),
  'London': ee.Geometry.Polygon([[[-0.11, 51.66], [-0.24, 51.66], [-0.35, 51.60], [-0.48, 51.56], [-0.51, 51.46], [-0.42, 51.35], [-0.30, 51.30], [-0.15, 51.28], [0.05, 51.28], [0.15, 51.34], [0.33, 51.48], [0.28, 51.58], [0.18, 51.66], [0.03, 51.69]]], null, false),
  'Lima': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Peru'), ee.Filter.eq('ADM1_NAME', 'Lima'), ee.Filter.eq('ADM2_NAME', 'Lima'))).geometry(),
  'Beijing': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([116.4074, 39.9042])).filter(ee.Filter.eq('ADM0_NAME', 'China')).first().geometry(),
  'SaoPaulo': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM1_NAME', 'Sao Paulo'), ee.Filter.eq('ADM2_NAME', 'Sao Paulo'))).geometry(),
  'SaintPetersburg': ee.FeatureCollection("WM/geoLab/geoBoundaries/600/ADM1").filter(ee.Filter.eq('shapeGroup', 'RUS')).filterBounds(ee.Geometry.Point([30.3158, 59.9343])).first().geometry(),
  'Melbourne': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([144.9631, -37.8136])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'MexicoCity': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Mexico')).filter(ee.Filter.or(ee.Filter.eq('ADM1_NAME', 'Distrito Federal'), ee.Filter.eq('ADM1_NAME', 'Ciudad de Mexico'))).geometry(),
  'Toronto': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([-79.3871, 43.6426])).filter(ee.Filter.eq('ADM0_NAME', 'Canada')).first().geometry(),
  'Stockholm': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Sweden'), ee.Filter.stringContains('ADM2_NAME', 'Stockholm'))).geometry(), 
  'Paris': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'France'), ee.Filter.eq('ADM2_NAME', 'Paris'))).geometry(),
  'BuenosAires': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.eq('ADM0_NAME', 'Argentina')).filterBounds(ee.Geometry.Point([-58.44, -34.61])).map(function(f) { return f.set('area', f.geometry().area()); }).sort('area').first().geometry(),
  'CapeTown': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([18.4241, -33.9249])).filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).first().geometry(),
  'Cairo': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([31.2357, 30.0444])).filter(ee.Filter.eq('ADM0_NAME', 'Egypt')).first().geometry(),
  'Singapore': ee.FeatureCollection("FAO/GAUL/2015/level0").filter(ee.Filter.eq('ADM0_NAME', 'Singapore')).geometry(),
  'NewDelhi': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'India'), ee.Filter.eq('ADM1_NAME', 'Delhi'))).geometry(),
  'LosAngeles': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.and(ee.Filter.eq('STATEFP', '06'), ee.Filter.eq('NAME', 'Los Angeles'))).geometry(),
  'Johannesburg': ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.eq('ADM0_NAME', 'South Africa')).filter(ee.Filter.eq('ADM1_NAME', 'Gauteng')).filter(ee.Filter.stringContains('ADM2_NAME', 'Johannesburg')).geometry(),
  'NewYork': ee.FeatureCollection("TIGER/2018/Counties").filter(ee.Filter.eq('STATEFP', '36')).filter(ee.Filter.inList('NAME', ['New York', 'Kings', 'Queens', 'Bronx', 'Richmond'])).geometry(),
  'Darwin': ee.FeatureCollection("FAO/GAUL/2015/level2").filterBounds(ee.Geometry.Point([130.8456, -12.4634])).filter(ee.Filter.eq('ADM0_NAME', 'Australia')).first().geometry(),
  'Dubai': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'United Arab Emirates'), ee.Filter.eq('ADM1_NAME', 'Dubai'))).geometry(),
  'Athens': ee.FeatureCollection("FAO/GAUL/2015/level1").filter(ee.Filter.and(ee.Filter.eq('ADM0_NAME', 'Greece'), ee.Filter.eq('ADM1_NAME', 'Attiki'))).geometry(),
  'Jakarta': ee.FeatureCollection("FAO/GAUL/2015/level1").filterBounds(ee.Geometry.Point([106.827, -6.175])).filter(ee.Filter.eq('ADM0_NAME', 'Indonesia')).first().geometry().intersection(ee.Geometry.Rectangle([106.60, -6.40, 107.00, -6.00]))
};

var assetRoot = 'your_project_id';
var startYear = 2020;
var endYear = 2024;
var modAngles = ee.ImageCollection('MODIS/061/MOD09GA')
  .select('SolarZenith');

var missingKernel = ee.Image.constant(0).rename('missing_kernel')
  .toFloat().updateMask(ee.Image.constant(0));
var missingOriginal = ee.Image.constant(0).rename('missing_original')
  .toFloat().updateMask(ee.Image.constant(0));
var missingSolar = ee.Image.constant(0).rename('SolarZenith')
  .toFloat().updateMask(ee.Image.constant(0));

Object.keys(cityConfigs).forEach(function(cityName) {
  var roi = cityConfigs[cityName];

  for (var year = startYear; year <= endYear; year++) {
    var startDate = ee.Date.fromYMD(year, 1, 1);
    var endDate = ee.Date.fromYMD(year + 1, 1, 1);
    var N = endDate.difference(startDate, 'day');
    var dayList = ee.List.sequence(0, N.subtract(1));

    var params = ee.Image(assetRoot + cityName + '_' + year + '_GUTA_10P');
    var a_sw_ig = params.select('a_sw_ig');
    var a_w = params.select('a_w');
    var a_sg_ig = params.select('a_sg_ig');

    var kernelOriginal = ee.Image(
      assetRoot + cityName + '_' + year + '_threeK'
    );
    var kernelBandNames = kernelOriginal.bandNames();
    var kernelImage = kernelOriginal.addBands(missingKernel);

    var originalLst = ee.Image(
      assetRoot + cityName + '_' + year + '_Original_LST'
    );
    var originalBandNames = originalLst.bandNames();
    var originalSafe = originalLst.addBands(missingOriginal);
    var yearlyAngles = modAngles.filterDate(startDate, endDate).filterBounds(roi);

    var dailyLstList = dayList.map(function(d) {
      var currentDate = startDate.advance(ee.Number(d), 'day');
      var nextDate = currentDate.advance(1, 'day');
      var dateString = currentDate.format('yyyy_MM_dd');
      var outputBandName = ee.String('LST_').cat(dateString);

      var shortOriginalName = ee.String('L_').cat(dateString);
      var fullOriginalName = shortOriginalName.cat('_LST_Day_1km');
      var safeOriginalName = ee.String(ee.Algorithms.If(
        originalBandNames.contains(fullOriginalName),
        fullOriginalName,
        ee.Algorithms.If(
          originalBandNames.contains(shortOriginalName),
          shortOriginalName,
          'missing_original'
        )
      ));
      var originalLstDay = originalSafe.select([safeOriginalName])
        .rename('original_lst').toFloat();

      var getKernel = function(suffix) {
        var name = ee.String('d_').cat(dateString).cat(suffix);
        var safeName = ee.String(ee.Algorithms.If(
          kernelBandNames.contains(name), name, 'missing_kernel'
        ));
        return kernelImage.select([safeName]).rename('kernel').toFloat();
      };
      var kiso = getKernel('_kiso');
      var kori = getKernel('_kori');
      var kshw = getKernel('_kshw');

      var dailyAngles = yearlyAngles.filterDate(currentDate, nextDate);
      var solarImage = ee.Image(ee.Algorithms.If(
        dailyAngles.size().gt(0), dailyAngles.first(), missingSolar
      ));
      var theta_s = solarImage.select('SolarZenith')
        .multiply(0.01).multiply(Math.PI / 180);

      var term1 = a_sw_ig.multiply(theta_s.cos()).multiply(kiso);
      var term2 = a_w.multiply(theta_s.multiply(2).sin()).multiply(kori);
      var term3 = a_sg_ig.multiply(theta_s.cos()).multiply(kshw);
      var delta_lst = term1.add(term2).add(term3);

      return originalLstDay.subtract(delta_lst)
        .rename([outputBandName])
        .toFloat()
        .set({
          'system:time_start': currentDate.millis(),
          'date': currentDate.format('yyyy-MM-dd')
        });
    });

    var outputBandNames = dayList.map(function(d) {
      return ee.String('LST_').cat(
        startDate.advance(ee.Number(d), 'day').format('yyyy_MM_dd')
      );
    });
    var yearLstImg = ee.ImageCollection.fromImages(dailyLstList)
      .toBands().rename(outputBandNames).toFloat().clip(roi);

    var exportId = cityName + '_' + year + '_LST_Nadir';
    Export.image.toAsset({
      image: yearLstImg,
      description: 'Export_' + exportId,
      assetId: assetRoot + exportId,
      region: roi.bounds(),
      scale: 1000,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
  }
});

print('在 Tasks 中启动导出。');