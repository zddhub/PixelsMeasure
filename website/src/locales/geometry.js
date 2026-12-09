import { defaultLocale } from "../site-locales.js";

const geometryCopy = {
  "en-US": {
    line: "Line",
    lineBody: "Drag or place two endpoints to measure a line’s length and inclination.",
    angle: "Angle",
    angleBody: "Place three points to measure the angle between two edges.",
    boundingBox: "Bounding Box",
    shape: "Shape",
    shapeAlt: "The red measurement outline follows the rounded rectangle’s corners.",
    shapeBody: "Draw around an object to measure corner radii, diameters, side lengths, and angles."
  },
  "zh-Hans": {
    line: "线段",
    lineBody: "拖动或依次放置两个端点，测量线段的长度和倾角。",
    angle: "夹角",
    angleBody: "依次放置三个点，测量两条边之间的夹角。",
    boundingBox: "包围盒",
    shape: "形状",
    shapeAlt: "红色测量轮廓贴合矩形的圆角。",
    shapeBody: "框选对象，即可测量圆角半径、直径、边长和内角。"
  },
  "zh-Hant": {
    line: "線段",
    lineBody: "拖曳或依序標記兩個端點，即可測量線段的長度和傾角。",
    angle: "夾角",
    angleBody: "依序標記三個點，即可測量兩條邊之間的夾角。",
    boundingBox: "外框",
    shape: "形狀",
    shapeAlt: "紅色測量輪廓沿著矩形的圓角。",
    shapeBody: "框選物件，即可測量圓角半徑、直徑、邊長與內角。"
  },
  "fr-FR": {
    line: "Segment",
    lineBody: "Tracez un segment ou placez ses deux extrémités pour mesurer sa longueur et son inclinaison.",
    angle: "Angle",
    angleBody: "Placez trois points pour mesurer l’angle entre deux bords.",
    boundingBox: "Cadre englobant",
    shape: "Forme",
    shapeAlt: "Le contour rouge de mesure suit les coins arrondis du rectangle.",
    shapeBody: "Encadrez un objet pour mesurer ses rayons d’angle, diamètres, longueurs et angles intérieurs."
  },
  "de-DE": {
    line: "Strecke",
    lineBody: "Ziehe eine Strecke oder setze zwei Endpunkte, um ihre Länge und Neigung zu messen.",
    angle: "Winkel",
    angleBody: "Setze drei Punkte, um den Winkel zwischen zwei Kanten zu messen.",
    boundingBox: "Begrenzungsrahmen",
    shape: "Form",
    shapeAlt: "Die rote Messkontur folgt den abgerundeten Ecken des Rechtecks.",
    shapeBody: "Ziehe einen Rahmen um ein Objekt, um Radien, Durchmesser, Seitenlängen und Innenwinkel zu messen."
  },
  it: {
    line: "Segmento",
    lineBody: "Traccia un segmento o posiziona i due estremi per misurarne la lunghezza e l’inclinazione.",
    angle: "Angolo",
    angleBody: "Posiziona tre punti per misurare l’angolo tra due bordi.",
    boundingBox: "Riquadro di delimitazione",
    shape: "Forma",
    shapeAlt: "Il contorno rosso di misura segue gli angoli arrotondati del rettangolo.",
    shapeBody: "Traccia un riquadro attorno a un oggetto per misurare raggi, diametri, lati e angoli interni."
  },
  ja: {
    line: "線分",
    lineBody: "ドラッグするか2つの端点を指定して、線分の長さと傾きを測ります。",
    angle: "角度",
    angleBody: "3点を順に指定して、2つの辺の間の角度を測ります。",
    boundingBox: "境界ボックス",
    shape: "図形",
    shapeAlt: "赤い測定線が長方形の丸い角に沿っています。",
    shapeBody: "対象を囲むと、角丸半径、直径、辺の長さ、内角を測れます。"
  },
  ko: {
    line: "선분",
    lineBody: "드래그하거나 두 끝점을 지정해 선분의 길이와 기울기를 측정하세요.",
    angle: "각도",
    angleBody: "세 점을 차례로 지정해 두 변 사이의 각도를 측정하세요.",
    boundingBox: "경계 상자",
    shape: "도형",
    shapeAlt: "빨간 측정선이 사각형의 둥근 모서리를 따라갑니다.",
    shapeBody: "객체를 상자로 둘러싸 모서리 반경, 지름, 변 길이, 내각을 측정하세요."
  },
  ru: {
    line: "Отрезок",
    lineBody: "Проведите отрезок или укажите две его конечные точки, чтобы узнать длину и наклон.",
    angle: "Угол",
    angleBody: "Укажите три точки, чтобы измерить угол между двумя сторонами.",
    boundingBox: "Ограничивающая рамка",
    shape: "Фигура",
    shapeAlt: "Красный измерительный контур повторяет скруглённые углы прямоугольника.",
    shapeBody: "Обведите объект рамкой, чтобы измерить радиусы скругления, диаметры, стороны и внутренние углы."
  },
  "es-MX": {
    line: "Segmento",
    lineBody: "Arrastra o marca dos extremos para medir la longitud y la inclinación de un segmento.",
    angle: "Ángulo",
    angleBody: "Marca tres puntos para medir el ángulo entre dos bordes.",
    boundingBox: "Cuadro delimitador",
    shape: "Forma",
    shapeAlt: "El contorno rojo de medición sigue las esquinas redondeadas del rectángulo.",
    shapeBody: "Dibuja un recuadro alrededor de un objeto para medir radios, diámetros, lados y ángulos interiores."
  }
};

export function measurementTools(locale, measurements, { spacingTitle, spacingAlt }) {
  const copy = geometryCopy[locale] || geometryCopy[defaultLocale];
  const { object, guides, cross, tolerance } = Object.fromEntries(
    measurements.map(tool => [tool.mode, tool])
  );

  return [
    {
      mode: "object", id: "tool-object", title: object.title,
      modes: [
        { ...object, id: "tool-bounding-box", title: copy.boundingBox },
        { mode: "shape", id: "tool-shape", title: copy.shape, body: copy.shapeBody, alt: copy.shapeAlt }
      ]
    },
    { mode: "spacing", id: "spacing", title: spacingTitle, alt: spacingAlt },
    { ...guides, id: "tool-guides" },
    { ...cross, id: "tool-cross" },
    { mode: "line", id: "tool-line", title: copy.line, body: copy.lineBody },
    { mode: "angle", id: "tool-angle", title: copy.angle, body: copy.angleBody },
    { ...tolerance, id: "tool-tolerance" }
  ];
}
