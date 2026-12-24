# dsh-hazplan-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

> **P0 विनियामक ताज़गी सूचना (2026-05-01)**: *PRC का खतरनाक रसायन सुरक्षा कानून* (राष्ट्रपति आदेश सं. 64) 2026-05-01 से प्रभावी हुआ और पूर्व *खतरनाक रसायन सुरक्षा प्रबंधन विनियम* का स्थान लिया। उपयोग से पहले लागू नियमों को सत्यापित करें।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,079** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazplan-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-hazplan-check` प्रक्रिया-सुरक्षा इंजीनियरों और HAZOP अध्ययन टीमों के लिए एक ऑफ़लाइन, केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML HAZOP वर्कशीट (चीनी और अंग्रेजी दोनों हेडर समर्थित) पढ़ता है और आवश्यक स्तंभों, नोड ट्रेसबिलिटी, गाइड-वर्ड शब्दावली, प्रक्रिया तत्वों, संगठन जोखिम स्तरों, हेडर अध्ययन विषय और पैरामीटर + गाइड-वर्ड विचलन संगति के लिए `rules/hazplan-check.yaml` (`HZ-001`–`HZ-007`) से जाँच करता है।

![dsh-hazplan-check tool card screenshot](docs/assets/dsh-hazplan-check-tool-card-2026-12-14.png)

## त्वरित आरंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-hazplan-check
```

2. इसे अपने प्रोफ़ाइल पैच में सक्षम करें (वैकल्पिक रूप से अपने जोखिम स्तर और कस्टम गाइड वर्ड जोड़ें):

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        riskLevels: [高, 中, 低]
        guideWords: [无, 多, 少, 伴随, 部分, 相反, 异常]
```

3. पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (`lib/` बनाने के लिए पहले `pnpm run build` चलाएँ):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hazplan-check'
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट सारांश: `hazplan_check: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 1` (`samples/quickstart/expected/result.json` के अनुसार)। अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-hazplan-check` चलाएँ।

## मुख्य क्षमताएँ

- **HAZOP वर्कशीट गुणवत्ता के लिए सात नियम**: आवश्यक समस्या और कारण फ़ील्ड (`HZ-001`), नोड रिकॉर्डिंग (`HZ-002`), मानक तालिका 1/2 या कस्टम गाइड वर्ड (`HZ-003`), तत्व ट्रेसबिलिटी (`HZ-004`), संगठन जोखिम स्तर (`HZ-005`), हेडर अध्ययन विषय (`HZ-006`) और विचलन व्युत्पत्ति (`HZ-007`) की जाँच करता है।
- **सामान्यीकृत विचलन मिलान**: `HZ-007` किसी भी शब्द क्रम में रिक्त स्थान और सामान्य संयोजक (`+`, `、`, `/`, `-`, `—`, `的`, `：`) हटाता है ताकि कॉपी-पेस्ट पंक्ति असंगतियाँ जल्दी पकड़ी जा सकें।
- **द्विभाषी कॉलम पहचान**: वाणिज्यिक HAZOP निर्यात के लिए स्पेस, अंडरस्कोर और हाइफ़न अनदेखा करते हुए केस-इनसेंसिटिव हेडर मिलान (जैसे `Guide Word`, `guide_word`, `guideword`) करता है।
- **स्पष्ट स्किप और केवल-पठन सुरक्षा**: गायब कॉलम या अनकॉन्फ़िगर सूचियाँ `skipped` में रिपोर्ट होती हैं; बिना किसी नेटवर्क या मॉडल कॉल के शुद्ध इन-मेमोरी निष्पादन और गैर-घातक पार्स `warnings`।

## कार्यप्रणाली

वर्कशीट को `parseMaterial()` के माध्यम से `WorksheetInput` में पार्स किया जाता है, छह पंक्ति-स्तरीय नियमों और हेडर नियम `HZ-006` से मूल्यांकन किया जाता है, और `buildView()` द्वारा `issues[]` व `skipped[]` में प्रस्तुत किया जाता है।

![dsh-hazplan-check matrix and flow](docs/assets/dsh-hazplan-check-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `hazplan_check` (`native` और `ptc` दोनों मोड में चलता है; बहु-वर्कशीट बैच के लिए `ptc` अनुशंसित; पूर्ण स्कीमा और नियम सूची [docs/configuration.md](docs/configuration.md) में हैं)।
- **UI**: अतिरिक्त क्लाइंट स्लॉट, स्लैश कमांड या HTTP रूट पंजीकृत किए बिना सीधे DSH होस्ट टूल कार्ड में रेंडर होता है।

## कॉन्फ़िगरेशन

सभी सात प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `riskLevels`, `guideWords`, `timeoutMs`) और चार नियम-स्तरीय कुंजियाँ [docs/configuration.md](docs/configuration.md) में प्रलेखित हैं।

```yaml
- insert:
    - id: dsh-hazplan-check
      name: dsh-hazplan-check
      config:
        onlyRules: [HZ-001, HZ-002, HZ-003, HZ-007]
        riskLevels: [高, 中, 低]
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय, केवल-पठन ESM प्लगइन (`network: false`, `writes: []`), जो बिना किसी आउटबाउंड ट्रैफ़िक, मॉडल कॉल या फ़ाइल लेखन के केवल उपयोगकर्ता द्वारा निर्दिष्ट वर्कशीट पढ़ता है।
- **इंजीनियरिंग दायरा**: केवल वर्कशीट पूर्णता और शाब्दिक व्युत्पत्ति संगति की जाँच करता है — नोड ग्रैन्युलैरिटी, जोखिम-रेटिंग सटीकता, विचलन की प्रक्रिया वैधता या सुरक्षा उपायों की पर्याप्तता का मूल्यांकन नहीं करता।
- **वैकल्पिक हेडर और कस्टम सूचियाँ**: `riskLevels` (`HZ-005`) खाली आता है और कॉन्फ़िगर होने तक `skipped` में दर्ज होता है; हेडर-रहित शीट `HZ-006` पर `requireHeader: false` सेट कर सकती हैं।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` और `pnpm@11.7.0`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **कस्टम जोखिम मैट्रिक्स और गाइड वर्ड**: `cordis.yml` में सीधे `riskLevels` और पूर्व-घोषित `guideWords` कॉन्फ़िगर करें, या `rulesFile` द्वारा `HZ-001` के `requiredFields` अनुकूलित करने हेतु `rules/hazplan-check.yaml` कॉपी करें।
- **बैच ऑडिटिंग**: एक ही सत्र में कई यूनिट वर्कशीट ऑडिट करने के लिए `ptc` मोड को समायोजित `timeoutMs` बजट के साथ संयोजित करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या यह 「No Flow」 पकड़ सकता है जब पैरामीटर 「Temperature」 और गाइड वर्ड 「No」 हो?**
हाँ। जब तीनों स्तंभ मौजूद हों, तो `HZ-007` जाँचता है कि विचलन पाठ में किसी भी क्रम में पैरामीटर + गाइड-वर्ड संयोजन है और कॉपी-पेस्ट त्रुटियों जैसी असंगतियाँ दिखाता है।

**यदि `riskLevels` खाली हो तो क्या `HZ-005` चुपचाप पास हो जाएगा?**
नहीं। चूँकि मानक एकल जोखिम पैमाना निर्धारित नहीं करता, इसलिए खाली `riskLevels` सूची के कारण `HZ-005` खुद को `skipped` में दर्ज करता है।

**कस्टम गाइड वर्ड ने `HZ-003` क्यों ट्रिगर किया?**
डिफ़ॉल्ट रूप से `HZ-003` मानक तालिका 1/2 शब्दावली की जाँच करता है। अपने कॉन्फ़िग के `guideWords` में पूर्व-घोषित कस्टम गाइड वर्ड जोड़ें ताकि केवल असूचीबद्ध शब्द ही चिह्नित हों।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा, जो `dsh-hazchem-check`, `dsh-hidden-risk-map` और `dsh-emergency-plan` के साथ जुड़ता है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइप-चेकिंग, Vitest परीक्षण, उद्धरण गार्ड (`check:citations`), README सिंक जाँच, स्व-निहित सत्यापन और लॉकफ़ाइल जाँच चलाता है। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
