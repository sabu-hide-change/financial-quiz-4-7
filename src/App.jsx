// npm install lucide-react recharts firebase
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Check,
  X,
  Home,
  ChevronRight,
  RefreshCw,
  BarChart2,
  BookOpen,
  User,
  ArrowRight,
  HelpCircle,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, doc, onSnapshot, setDoc } from "firebase/firestore";

/* ===================== 定数・設定 ===================== */
// 他の問題集アプリとデータが混ざらないよう一意の識別子を付与（後から一括書き換え可能）
const APP_ID = "QuizApp_4_7_Programming_Language_001";

// APIキー等は import.meta.env から取得（直書き厳禁）
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Firebase 初期化（未設定でもクラッシュさせず LocalStorage のみで動作させる）
let app = null;
let auth = null;
let db = null;
let firebaseReady = false;
try {
  if (firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    firebaseReady = true;
    console.log("[init] Firebase initialized");
  } else {
    console.warn("[init] Firebase 未設定のため LocalStorage モードで動作します");
  }
} catch (e) {
  console.warn("[init] Firebase 初期化失敗。LocalStorage モードへフォールバック", e);
  firebaseReady = false;
}

/* ===================== 収録データ（完全ノンカット） ===================== */
const QUESTIONS = [
  {
    "id": 1,
    "title": "プログラム言語の概要",
    "source": "スマート問題集 4-7",
    "question": "プログラム言語に関する次の文中の空欄に入る語句として、最も適切なものはどれか。CPU が理解できる命令は「機械語（マシン語）」というプログラム言語で書かれた命令だが、人間が機械語を理解してプログラミングするのは至難の業である。そのため、機械語の命令を、人間がわかる単語に対応させた（）という言語が考えられた。\n（）は、機械語の命令と1対1で対応した低水準言語である。",
    "choices": [
      {
        "label": "ア",
        "text": "C言語"
      },
      {
        "label": "イ",
        "text": "アセンブラ言語"
      },
      {
        "label": "ウ",
        "text": "PHP"
      },
      {
        "label": "エ",
        "text": "CGI"
      }
    ],
    "answer": "イ",
    "note": "本問ではアセンブラ言語について問われています。\nコンピュータによる情報処理は、CPUで実行されます。CPUが理解できる命令は「機械語（マシン語）」というプログラム言語で書かれた命令だけであり、機械語では、命令を0 と1から構成される2進数で表します。\nしかし、人間が機械語を理解してプログラミングするのは至難の業であるため、機械語の命令を、人間がわかる単語に対応させたアセンブラ言語という言語が考えられました。\nアセンブラ言語は、機械語の命令と1対1で対応した言語です。例えば、機械語で「0101･･･」という命令を、アセンブラ言語では「ADD･･･」（足す）というような命令文で表します。アセンブラ言語で作成したプログラムを、機械語に変換することで、コンピュータが命令を実行できるようになります。\n機械語およびアセンブラ言語について理解しておきましょう。",
    "choiceExp": "ア　×：\nC言語は、アセンブラ言語よりも人間に分かりやすいプログラム言語である高水準言語の１つです。\nイ　○：\n正しい記述です。\nウ　×：\nPHPは、動的にHTMLデータを生成することによって、動的なウェブページを実現することを主な目的としたプログラミング言語であり、高水準言語の１つです。\nエ　×：\nCGIは、ウェブサーバ上でユーザプログラムを動作させるための仕組みであり、プログラム言語ではありません。",
    "hasLangTable": false
  },
  {
    "id": 2,
    "title": "言語プロセッサ1",
    "source": "スマート問題集 4-7",
    "question": "言語プロセッサに関する記述として、最も不適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "言語プロセッサは、ソースプログラムをオブジェクトプログラムに変換する。"
      },
      {
        "label": "イ",
        "text": "コンパイラやインタプリタは言語プロセッサの一種である。"
      },
      {
        "label": "ウ",
        "text": "コードジェネレータは言語プロセッサの一種であり、入出力条件や処理条件をパラメータで指定する。"
      },
      {
        "label": "エ",
        "text": "アセンブラ言語を実行する際には、言語プロセッサは不要である。"
      }
    ],
    "answer": "エ",
    "note": "本問では言語プロセッサについて問われています。\n言語プロセッサは、プログラムをCPUで実行する際に、プログラムを機械語に変換するソフトウェアです。\n人間がプログラム言語で作成したプログラムを「ソースプログラム」と呼びます。ソースプログラムは、元のプログラムと言う意味です。\nソースプログラムを、言語プロセッサで翻訳することで、機械語に変換します。言語プロセッサが作成した翻訳後のプログラムのことを「オブジェクトプログラム」と呼びます。オブジェクトプログラムは、目的のプログラムという意味です。\n言語プロセッサには、コンパイラ、インタプリタ、コードジェネレータ、アセンブラなどがあります。\n言語プロセッサの概要について理解しておきましょう。",
    "choiceExp": "ア　○：\n正しい記述です。\nイ　○：\n正しい記述です。コンパイラとインタプリタは、どちらも言語プロセッサですが、翻訳のタイミングが異なります。\nウ　○：\n正しい記述です。コードジェネレータは、入出力条件や処理条件をパラメータで指定することによって、処理内容ごとのプログラムを最適化して生成します。詳細な手続きを記述する必要がないため、プログラムの生成や修正が容易という特徴があります。\nエ　×：\nCPUが直接理解できるのは機械語だけであるため、アセンブラ言語を実行する際にも、言語プロセッサが必要です。アセンブラ言語を機械語に翻訳する言語プロセッサをアセンブラと呼びます。",
    "hasLangTable": false
  },
  {
    "id": 3,
    "title": "言語プロセッサ2",
    "source": "スマート問題集 4-7",
    "question": "言語プロセッサに関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "インタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行する。インタプリタ型のプログラム言語として代表的なものにCOBOLがある。"
      },
      {
        "label": "イ",
        "text": "インタプリタは作成中のプログラムでも実行することが可能である。"
      },
      {
        "label": "ウ",
        "text": "コンパイラはソースコードをオブジェクトコードに一括変換するのでインタプリタに比べて実行速度は速い。コンパイラ型のプログラム言語として代表的なものにJavaScriptがある。"
      },
      {
        "label": "エ",
        "text": "コンパイラ型よりインタプリタ型のプログラム言語の方が、大規模なプログラムの開発に向いている。"
      }
    ],
    "answer": "イ",
    "note": "本問ではコンパイラやインタプリタについて問われています。\nコンパイラは、プログラムを一括して機械語に翻訳する言語プロセッサです。\nコンパイラは、コンピュータがプログラムを実行する際には、既に機械語となっているため、実行速度が速いというメリットがあります。一方、プログラムの開発や修正のたびに、コンパイルをする必要があるため、プログラムの開発や修正の手間がかかるというデメリットがあります。\nインタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行する言語プロセッサです。\nインタプリタは、プログラムを翻訳しながら実行するため、実行速度が遅いというデメリットがあります。一方、作成中のプログラムをいつでも実行できるため、プログラム作成や修正作業が簡単というメリットがあります。\nコンパイラおよびインタプリタの特徴について理解しておきましょう。",
    "choiceExp": "ア　×：\nインタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行しますが、COBOLはコンパイラ型のプログラム言語です。\nイ　○：\nインタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行するため、作成中のプログラムでも実行することが可能です。\nウ　×：\nコンパイラはソースコードをオブジェクトコードに一括変換し、インタプリタに比べて実行速度は速くなることについては、記述は適切です。ただし、JavaScriptはインタプリタ型のプログラム言語です。\nエ　×：\nコンパイラの方がインタプリタに比べてプログラムの実行速度が速いことから、インタプリタ型よりもコンパイラ型のプログラム言語の方が、大規模なプログラムの開発に向いています。",
    "hasLangTable": false
  },
  {
    "id": 4,
    "title": "手続き型言語",
    "source": "スマート問題集 4-7",
    "question": "プログラム言語の手続き型言語に関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "手続き型言語には、コンパイラ型とインタプリタ型の言語がある。"
      },
      {
        "label": "イ",
        "text": "代表的な手続き型言語には、COBOL、C言語、FORTRAN、Javaなどがある。"
      },
      {
        "label": "ウ",
        "text": "C言語は、事務処理用に広く使われ、主にメインフレームにて使用されてきた。"
      },
      {
        "label": "エ",
        "text": "FORTRANは、科学技術計算に用いられるインタプリタ型のプログラム言語である。"
      }
    ],
    "answer": "ア",
    "note": "本問では手続き型のプログラム言語について問われています。\n手続き型の言語では、処理の順番に沿って1つずつ命令を記述します。\n代表的な手続き型言語には、COBOL、C言語、FORTRAN、BASICなどがあります。\nCOBOLは、事務処理用に広く使われている言語であり、古くからメインフレームで使われています。\nC言語は、ISO（国際標準化機構）やJIS（日本産業規格）で標準として採用されている、広く普及している手続き型言語です。UNIXもC言語で記述されています。\nFORTRANは、科学技術計算に向いています。\nBASICは、初心者向けのインタプリタ型の言語です。\n手続き型言語の種類と内容について理解しておきましょう。",
    "choiceExp": "ア　○：手続き型言語には、コンパイラ型とインタプリタ型の言語があります。\nイ　×：\nJavaは手続き型のプログラム言語ではありません。\nウ　×：\n記述はCOBOLについての説明です。\nエ　×：\nFORTRANは、科学技術計算に用いられますが、コンパイラ型のプログラム言語です。",
    "hasLangTable": false
  },
  {
    "id": 5,
    "title": "非手続き型言語",
    "source": "スマート問題集 4-7",
    "question": "プログラム言語の非手続き型言語に関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "C++、Java、SQLは、非手続き型のオブジェクト指向言語である。"
      },
      {
        "label": "イ",
        "text": "Javaのソースプログラムをコンパイルした後の中間コードは特定のCPUに依存せずに実行できる。"
      },
      {
        "label": "ウ",
        "text": "C言語は手続き型、C++は非手続き型であるが、どちらもオブジェクト指向言語である。"
      },
      {
        "label": "エ",
        "text": "Javaは、データベースへの問合せなどの操作を行うために開発された言語である。"
      }
    ],
    "answer": "イ",
    "note": "本問では非手続き型のプログラム言語について問われています。\n非手続き型の言語は、細かい処理手順をあまり意識せずに、実現したい機能を中心に記述します。\n代表的な非手続き型言語には、「C++」や「Java」などのオブジェクト指向言語があります。\nC++は、C言語にオブジェクト指向の特徴を加えた言語です。オブジェクト指向では、データとそれを操作する処理を一体化します。これによって、オブジェクトを部品のように組み合わせて開発することができます。\nJavaは、C++で導入されたオブジェクト指向を、さらに強化したオブジェクト指向言語です。Java から派生した様々な技術は、インターネット上のアプリケーションで広く用いられています。\nSQL言語は、データベースへの問合せなどの操作を行う言語であり、非手続き型言語に分類されます。\n手続き型言語の種類と内容について理解しておきましょう。\nなお、非手続き型言語も含めた、主なプログラミング言語についてまとめると、次の表のようになります。確認しておきましょう。",
    "choiceExp": "ア　×：\nSQLは、非手続き型言語に分類されますが、オブジェクト指向言語ではありません。\nイ　○：\n正しい記述です。Javaは特定のOSやCPUに依存しないことが特徴です。\nウ　×：\nC言語は手続き型言語ですが、オブジェクト指向言語ではありません。\nエ　×：\nSQLの説明に関する記述です。",
    "hasLangTable": true
  },
  {
    "id": 6,
    "title": "プログラミング言語の種類",
    "source": "スマート問題集 4-7",
    "question": "プログラム言語に関する次の文中の空欄Ａ～Ｃに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。プログラム言語の第1世代言語は、機械語であり、第2世代言語は（　Ａ）である。さらに、（　Ｂ）は第3世代言語と呼ばれ、第4世代言語の代表例は（　Ｃ）である。",
    "choices": [
      {
        "label": "ア",
        "text": "Ａ：アセンブラ言語　Ｂ：手続き型言語　Ｃ：SQL言語"
      },
      {
        "label": "イ",
        "text": "Ａ：アセンブラ言語　Ｂ：オブジェクト指向言語　Ｃ：非手続き型言語"
      },
      {
        "label": "ウ",
        "text": "Ａ：手続き型言語　Ｂ：非手続き型言語　Ｃ：SQL言語"
      },
      {
        "label": "エ",
        "text": "Ａ：手続き型言語　Ｂ：SQL言語　Ｃ：マークアップ言語"
      }
    ],
    "answer": "ア",
    "note": "本問ではプログラム言語の「世代」について問われています。\n機械語を第1世代、アセンブラ言語を第2世代、手続き型言語を第3世代の言語と呼ばれます。\nそして、第4世代言語は、エンドユーザが対話的に使用できる言語であり、代表例はSQL言語です。第3世代言語まではコンピュータの専門家が使うもので、第4 世代言語はユーザが自分の要求を実行できるという位置付けとなっています。\nプログラム言語の「世代」について理解しておきましょう。",
    "choiceExp": "A：アセンブラ言語\n第2世代言語は、アセンブラ言語です。\nB：手続き型言語\n第3世代言語は、手続き型言語です。機械語やアセンブラ言語に比べて、人間に理解しやすい表現になっています。\nC：SQL言語\n第4世代言語は、プログラミング言語のうち、アプリケーションの使用者となるエンドユーザが自ら開発できるように設計されたプログラミング言語の総称です。第4世代言語は「4GL」とも呼ばれます。　なお、マークアップ言語は、文章の構造や見た目を指定するためのプログラム言語です。代表的なマークアップ言語には、HTMLとXMLがあります。",
    "hasLangTable": false
  },
  {
    "id": 7,
    "title": "Webアプリケーションの構成",
    "source": "スマート問題集 4-7",
    "question": "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "Webサーバとデータベースは、物理的に別々のコンピュータで稼働させる必要がある。"
      },
      {
        "label": "イ",
        "text": "業務処理の変更のたびに、Webアプリケーションを動作させるためのプログラムを配布して、クライアント端末にインストールする必要がある。"
      },
      {
        "label": "ウ",
        "text": "業務処理はサーバ側で実行し，クライアントはHTML文書を読み込み、その結果を画面に表示する。"
      },
      {
        "label": "エ",
        "text": "クライアント端末に、WebサーバからのHTTP要求を待ち受けるサービスを常駐させておく必要がある。"
      }
    ],
    "answer": "ウ",
    "note": "本問ではWebアプリケーションの構成について問われています。\nWebアプリケーションは、Web上で実行されるアプリケーションであり、多くの場合、3階層の構成で実行されます。その階層は、Webブラウザ、Webサーバ、データベースです。\nWebブラウザは、利用者のコンピュータで実行される、Webページを表示するためのソフトウェアです。\nWebサーバでは、Webページの基になるHTML文書を管理します。クライアントのWebブラウザからの要求に応えて、HTML文書を送信します。\nデータベース層では、各種のデータを一元的に管理し、Webサーバ上のプログラムからの要求に応えて、データの入力や変更、検索などを行います。\nWebアプリケーションの構成について理解しておきましょう。",
    "choiceExp": "ア　×：\nWebサーバとデータベースを、物理的に同じコンピュータ上で稼働させることも可能です。\nイ　×：\nWebアプリケーションでは、クライアント端末にはWebブラウザが必要ですが、業務処理の変更などに際して、別途プログラムをインストールする必要はありません。\nウ　○：\n正しい記述です。業務処理は、Webサーバ層やデータベース層にて行われます。\nエ　×：\nWebサーバ側に、クライアントであるWebブラウザからのHTTP要求を待ち受けるサービスを常駐させておく必要があります。",
    "hasLangTable": false
  },
  {
    "id": 8,
    "title": "Web アプリケーションの処理形態1",
    "source": "スマート問題集 4-7",
    "question": "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "HTMLで記述されたプログラムはWebサーバ上で処理され、その結果がインターネットを経由してクライアントに送り届けられる。"
      },
      {
        "label": "イ",
        "text": "JSPは、Javaによるサーバサイドアプリケーションを実現するためのテクノロジである。"
      },
      {
        "label": "ウ",
        "text": "ASP（Active Server Pages）は、Webサーバから外部のプログラムを実行する仕組みの1つである。"
      },
      {
        "label": "エ",
        "text": "Perlはテキスト処理などに利用されるコンパイラ型のプログラム言語で、Webアプリケーションの作成にも利用される。"
      }
    ],
    "answer": "イ",
    "note": "本問ではWebアプリケーションの処理形態について問われています。\nWebアプリケーションの3階層構成では、プログラムをWebブラウザで実行する方法と、Webサーバで実行する方法があります。\nプログラムをWebサーバで実行する方法を「サーバサイドアプリケーション」、プログラムをクライアントのWebブラウザで実行する方法を「クライアントサイドアプリケーション」と呼びます。\nサーバサイドアプリケーションを作成するには、ASP（Active Server Pages）やJSP（Java Server Pages）といったプログラム言語や、CGI（Common Gateway Interface）というWebサーバから外部のプログラムを実行する仕組みを使用します。\nサーバサイドアプリケーションについて理解しておきましょう。",
    "choiceExp": "ア　×：\nHTMLで記述されたプログラムはクライアントのWebブラウザにて実行されます。\nイ　○：\n正しい記述です。JSPを使用すれば、様々なHTMLを動的に生成するプログラムを開発することができ、これらのプログラムをWebサーバ上で実行することで、Webアプリケーションを実現することができます。\nウ　×：\nCGIの説明に関する記述です。\nエ　×：\nPerlはテキスト処理などに利用されるプログラム言語で、Webアプリケーションの作成にも利用されますが、インタプリタ型の言語です。",
    "hasLangTable": false
  },
  {
    "id": 9,
    "title": "Web アプリケーションの処理形態2",
    "source": "スマート問題集 4-7",
    "question": "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "クライアントサイドアプリケーションは、クライアントであるWebブラウザでプログラムを実行する形態であり、Webサーバの負荷を軽減することができる。"
      },
      {
        "label": "イ",
        "text": "JavaScriptは、Java言語で作成したプログラムをWebブラウザで実行するものであり、Webサーバ上からダウンロードして、Webブラウザ上で実行される。"
      },
      {
        "label": "ウ",
        "text": "Javaアプレットで記述されたプログラムは、Webサーバに格納されており、クライアントからの要求に応じて、Webサーバ上で実行され、処理結果をWebブラウザに送信する。"
      },
      {
        "label": "エ",
        "text": "PHPは、クライアントサイドアプリケーションを実現するプログラム言語である。"
      }
    ],
    "answer": "ア",
    "note": "本問ではWebアプリケーションのクライアントサイドアプリケーションについて問われています。\nクライアントサイドアプリケーションは、クライアントであるWebブラウザでプログラムを実行する形態です。\nクライアントサイドアプリケーションを作成するには、JavaScriptやJavaアプレットなどの言語を使用します。\nJavaScriptは、Webページに動きや機能を埋め込むためのスクリプト言語です。\nJavaアプレットは、Java言語で作成したプログラムを、Webブラウザで実行するものです。Webページを表示する際に、Webサーバ上からJavaアプレットがダウンロードされ、ブラウザ上で実行されます。\nクライアントサイドアプリケーションについて理解しておきましょう。",
    "choiceExp": "ア　○：\n正しい記述です。全てのアプリケーションの処理をサーバーサイドで行うと、頻繁にネットワークの通信が発生するため処理が遅くなるとともに、Webサーバの負荷が高くなるという問題があります。\nイ　×：\nJavaScriptは、Webブラウザ上で実行されますが、Webページに動きや機能を埋め込むためのスクリプト言語であり、ダウンロードして実行するものではありません。また、JavaScriptは、構造はJava 言語に似ていますが、直接Java言語との関係はありません。\nウ　×：\nJavaアプレットは、Webサーバからクライアントにダウンロードされ、ブラウザ上で実行されます。\nエ　×：\nPHPは、動的サービスを作成するためのプログラミング言語で、データベースを操作する命令があらかじめ組み込まれているのが特徴です。PHPで作成したプログラムは、Webサーバ上で実行されます。",
    "hasLangTable": false
  },
  {
    "id": 10,
    "title": "マークアップ言語",
    "source": "スマート問題集 4-7",
    "question": "マークアップ言語に関する記述として、最も不適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "HTMLでは、タグと呼ばれる文字列を記述することで、リンクや色を指定することができる。"
      },
      {
        "label": "イ",
        "text": "HTMLで作成した文書は、バイナリ－ファイルであるHTMLファイルとして保存される。"
      },
      {
        "label": "ウ",
        "text": "HTMLでは使用できるタグは決められているが、XMLでは独自のタグを作ることができる。"
      },
      {
        "label": "エ",
        "text": "XMLは、ネットワーク上でのデータ交換に使用され、電子商取引にも利用されている。"
      }
    ],
    "answer": "イ",
    "note": "本問ではマークアップ言語について問われています。\nマークアップ言語は、文章の構造や見た目を指定するためのプログラム言語です。マークアップ言語では、元の文章と一緒に、「タグ」という文字列を記述することで、文章の構造や見た目を指定することができます。代表的なマークアップ言語には、HTMLとXMLがあります。\nHTMLは、Webページを記述する言語です。HTMLでは、タグを使うことで、文章の中にリンクや見出しなどを埋め込むことができます。\nXMLは、独自のタグを作ることができるマークアップ言語です。HTML では、タグの意味はあらかじめ決まっていましたが、XML ではタグを自由に定義できることが特長です。XMLは、タグを自由に定義できるという特長を生かして、電子商取引など、異なるアプリケーション間でデータのやり取りをすることに良く使われます。\nマークアップ言語について理解しておきましょう。",
    "choiceExp": "ア　○：\n正しい記述です。HTMLでは、タグを利用して、リンクや色、見出しの指定などができます。\nイ　×：\nHTMLで作成した文書は、テキストファイルとして保存されます。そのため、テキストエディタで表示や編集が可能です。\nウ　○：\nXMLではタグを自由に定義することができ、任意のマークアップ言語を作ることができます。このように、言語を定義するための上位の言語はメタ言語と呼ばれます。\nエ　○：\nXML による電子商取引では、取引相手と共通のタグを使う必要があるため、多くの企業との取引をする場合は、あらかじめ業界で標準化されたタグがあると便利です。様々な業界で、XMLのタグの標準化をする取組みが行われています。",
    "hasLangTable": false
  },
  {
    "id": 11,
    "title": "XML",
    "source": "スマート問題集 4-7",
    "question": "XMLに関する記述として、最も適切なものはどれか。",
    "choices": [
      {
        "label": "ア",
        "text": "SGMLは、XMLを拡張したものであり、論理構造を持った文書の作成に用いられる。"
      },
      {
        "label": "イ",
        "text": "XSLは、XMLをベースとしており、スマートフォン向けブラウザに対応したホームページの記述によく利用される。"
      },
      {
        "label": "ウ",
        "text": "XBRLは、XMLベースの言語であり、医療業界におけるデータ交換の促進を目的として開発された。"
      },
      {
        "label": "エ",
        "text": "ebXMLは、SOAPを拡張した規格であり、電子商取引における標準技術の策定を目的としている。"
      }
    ],
    "answer": "エ",
    "note": "本問ではXMLに関連する言語や規格などについて問われています。\nSGMLは、マークアップ言語の１つであり、タグを自由に定義できるメタ言語です。HTMLやXMLの基になっています。\nXSLは、XML文書の見た目や表示スタイルを指定するための言語です。\nXBRLは、財務諸表の作成・流通の効率化や再利用が促進されるように標準化されたXMLベースの言語です。\nebXMLは、世界規模での電子商取引に使われる標準技術の策定を目的とした団体およびその規格であり、業種や規模、国家に関係なく、あらゆる組織が利用できることを目的としています。\nXMLに関連する内容について理解しておきましょう。",
    "choiceExp": "ア　×：\nSGMLはXMLを拡張した言語ではなく、むしろXMLの源流に位置付けされます。\nイ　×：\nXSLを用いて、XML文書の見栄えを変化させることができますが、特にスマートフォンを意識したものではありません。\nウ　×：\nXBRLは、XMLを財務情報の交換に応用した言語であり、医療業界のデータ交換を目的として開発されたものではありません。\nエ　○：\nebXMLは、SOAPを拡張したメッセージ構造を使用しています。SOAPとは、アプリケーション間の通信を行うためのプロトコルであり、Webサービスを構成する技術の１つです。",
    "hasLangTable": false
  },
  {
    "id": 12,
    "title": "Webサービス",
    "source": "スマート問題集 4-7",
    "question": "Webサービスに関して、次のa～cの説明と、その説明に適する用語の組み合わせとして、最も適切なものを下記の解答群から選べ。a　Webサービスを登録・検索するためのシステムb　Webサービスを呼び出すためのインタフェース情報c　WebサービスのメッセージをHTTPで交換する通信規約",
    "choices": [
      {
        "label": "ア",
        "text": "a：UDDI　b：WSDL　c：SOAP"
      },
      {
        "label": "イ",
        "text": "a：WSDL　b：UDDI　c：SOAP"
      },
      {
        "label": "ウ",
        "text": "a：SOA 　b：WSDL　c：UDDI"
      },
      {
        "label": "エ",
        "text": "a：UDDI　b：SOA 　c：WSDL"
      }
    ],
    "answer": "ア",
    "note": "本問ではWebサービスについて問われています。\nWebサービスは、インターネットに分散したアプリケーション同士を連携するための仕組みです。\nWebサービスは、XML、SOAP、WSDL、UDDI の4つの技術から構成されています。\nXMLは、アプリケーション間でデータをやり取りする際に使用される言語です。\nSOAPは、アプリケーション間の通信を行うためのプロトコルです。\nWSDLは、Webサービスのインタフェースを記述したものです。これは、Webサービスの内容や入出力のデータ型などが書かれたXML文書となっています。\nUDDIは、Webサービスを検索するためのシステムです。\nWebサービスの技術について理解しておきましょう。",
    "choiceExp": "a：UDDI\nUDDIは、インターネット上のWebサービスの電話帳のようなもので、各社の様々なWeb サービスを登録しておき、Web サービスの利用者が検索できるようにするものです。\nb：WSDL\nWSDLは、そのWebサービスがどのような機能を持つのか、それを利用するためにはどのような要求をすればいいのか、などを記述する方法が定義されています。なお、SOAとは、サービス指向アーキテクチャのことであり、アプリケーションを部品化して、それらを組み合わせることでシステムを構成するアーキテクチャ（設計思想）です。\nc：SOAP\nSOAPは、プログラム同士がネットワーク経由でメッセージを交換するプロトコル（通信規約）であり、下位プロトコルとしてHTTPを利用することができます。",
    "hasLangTable": false
  }
];

// 大カテゴリ（レーダーチャート用）: Q1-6 プログラム言語 / Q7-12 Webアプリケーション
const CAT1_IDS = [1, 2, 3, 4, 5, 6];
const CAT2_IDS = [7, 8, 9, 10, 11, 12];

/* ===================== 永続化ユーティリティ ===================== */
const lsKey = (userId) => `${APP_ID}_${userId}`;

function loadLocal(userId) {
  try {
    const raw = localStorage.getItem(lsKey(userId));
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch (e) {
    console.warn("[local] 読み込み失敗、空で復帰", e);
    return {};
  }
}

function saveLocal(userId, data) {
  try {
    localStorage.setItem(lsKey(userId), JSON.stringify(data || {}));
  } catch (e) {
    console.warn("[local] 保存失敗", e);
  }
}

function parseProgress(data) {
  const d = data || {};
  return {
    progressIndex: Number(d.progressIndex || 0),
    progressMode: d.progressMode || "all",
    history: d.history || {},
    reviews: d.reviews || {},
  };
}

/* ===================== 主なプログラミング言語 一覧表（問5・解説専用 / 画像をインライン内製化） ===================== */
const LANG_ROWS = [
  { cat: "低水準言語", name: "機械語", feat: "命令を0と1から構成される2進数で表す。" },
  { cat: "低水準言語", name: "アセンブラ", feat: "機械語の命令を、人間がわかる単語に対応させた。" },
  { cat: "手続き型", name: "COBOL", feat: "事務処理用に古くからメインフレームで使われた。" },
  { cat: "手続き型", name: "C言語", feat: "UNIXの開発で用いられた。" },
  { cat: "手続き型", name: "FORTRAN", feat: "科学技術計算向けの言語。" },
  { cat: "手続き型", name: "BASIC", feat: "コンピュータ教育用に開発された。" },
  { cat: "非手続き型", name: "C++", feat: "C言語にオブジェクト指向の特徴を加えた言語。" },
  { cat: "非手続き型", name: "C#", feat: "C/C++をもとに拡張したオブジェクト指向言語。" },
  { cat: "非手続き型", name: "Java", feat: "インターネット上のアプリケーションで広く用いられた。" },
  { cat: "（第4世代）", name: "SQL", feat: "データベースの操作を行う。" },
  { cat: "スクリプト言語", name: "Perl", feat: "テキスト処理に優れたインタプリタ型言語。" },
  { cat: "スクリプト言語", name: "JavaScript", feat: "Webページに動きや機能を埋め込む。" },
  { cat: "スクリプト言語", name: "PHP", feat: "動的なWebページを作成できる。" },
  { cat: "スクリプト言語", name: "Python", feat: "AI・機械学習の開発、データ解析等幅広く活用。" },
  { cat: "スクリプト言語", name: "Ruby", feat: "Webサイト等で広く活用。" },
];

function LangTable() {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-700">
      <div className="bg-slate-800/80 px-4 py-2 text-sm font-bold text-sky-300">
        ◆ 主なプログラミング言語
      </div>
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="bg-slate-800/60 text-slate-300">
            <th className="border border-slate-700 px-3 py-2 font-semibold">分類</th>
            <th className="border border-slate-700 px-3 py-2 font-semibold">言語</th>
            <th className="border border-slate-700 px-3 py-2 font-semibold">特徴</th>
          </tr>
        </thead>
        <tbody>
          {LANG_ROWS.map((r, i) => (
            <tr key={i} className="odd:bg-slate-900/40 even:bg-slate-900/10">
              <td className="border border-slate-800 px-3 py-2 align-middle text-slate-400 whitespace-nowrap">
                {r.cat}
              </td>
              <td className="border border-slate-800 px-3 py-2 align-middle font-mono font-semibold text-indigo-300 whitespace-nowrap">
                {r.name}
              </td>
              <td className="border border-slate-800 px-3 py-2 align-middle text-slate-200 leading-relaxed">
                {r.feat}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ===================== テキスト整形描画（改行・構造行を保持して表示） ===================== */
function RichText({ text }) {
  const lines = (text || "").split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((ln, i) => {
        if (ln.trim() === "") return <div key={i} className="h-1" />;
        return (
          <p key={i} className="text-sm leading-relaxed text-slate-300">
            {ln}
          </p>
        );
      })}
    </div>
  );
}

/* ===================== ロゴ（インラインSVG） ===================== */
function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#lg)" />
      <path d="M17 19l-5 5 5 5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M31 19l5 5-5 5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 16l-6 16" stroke="#e0e7ff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* ===================== メインコンポーネント ===================== */
export default function App() {
  const [userId, setUserId] = useState(null);
  const [inputPass, setInputPass] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // 画面状態（"dashboard" | "quiz" | "result"）。ログイン画面は isAuthenticated で出し分け。
  const [screen, setScreen] = useState("dashboard");
  const screenRef = useRef(screen);
  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  const [progress, setProgress] = useState({
    progressIndex: 0,
    progressMode: "all",
    history: {},
    reviews: {},
  });

  const [mode, setMode] = useState("all");
  const [quizList, setQuizList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [pendingProgress, setPendingProgress] = useState(null);

  // ユーザーID変更時に初回ロードフラグをリセット
  const isFirstLoad = useRef(true);
  useEffect(() => {
    isFirstLoad.current = true;
  }, [userId]);

  /* ---------- 出題リスト構築 ---------- */
  const buildList = (m, hist, rev) => {
    if (m === "wrong")
      return QUESTIONS.filter((q) => hist?.[q.id] && hist[q.id].correct === false);
    if (m === "review") return QUESTIONS.filter((q) => rev?.[q.id]);
    return QUESTIONS;
  };

  /* ---------- 永続化（Firestore + LocalStorage フォールバック） ---------- */
  const persist = async (patch) => {
    const next = {
      progressIndex:
        patch.progressIndex !== undefined ? patch.progressIndex : progress.progressIndex,
      progressMode: patch.progressMode !== undefined ? patch.progressMode : progress.progressMode,
      history: patch.history !== undefined ? patch.history : progress.history,
      reviews: patch.reviews !== undefined ? patch.reviews : progress.reviews,
    };
    setProgress(next);
    if (!userId) return;
    saveLocal(userId, next);
    if (firebaseReady && db) {
      try {
        await setDoc(doc(db, APP_ID, userId), next, { merge: true });
        console.log("[persist] Firestore 保存完了", {
          progressIndex: next.progressIndex,
          progressMode: next.progressMode,
        });
      } catch (e) {
        console.warn("[persist] Firestore 保存失敗。LocalStorage のみ保持", e);
      }
    }
  };

  /* ---------- 合言葉ログイン ---------- */
  const handleLogin = async () => {
    const id = inputPass.trim();
    if (!id) {
      setLoginError("合言葉を入力してください。");
      return;
    }
    setLoginLoading(true);
    setLoginError("");
    console.log("[login] 合言葉入力により接続開始:", id);
    try {
      if (firebaseReady && auth) {
        await signInAnonymously(auth);
        console.log("[login] 匿名認証成功（通信可能状態）。履歴フェッチを待機");
      }
      // ※ 認証成功だけでは isAuthenticated にしない。
      //   userId を確定させ、購読 effect 内の初回フェッチ完了で初めてゲートを開く。
      setUserId(id);
    } catch (e) {
      console.warn("[login] 認証失敗。LocalStorage モードで復元", e);
      // 認証失敗時も LocalStorage から復元して継続
      setUserId(id);
    }
  };

  /* ---------- 認証後：Firestore購読（screenRefガード付き） ---------- */
  useEffect(() => {
    if (!userId) return;
    let unsub = () => {};

    const openGate = (parsed, fromSnapshot) => {
      setProgress(parsed);
      setIsAuthenticated(true);
      setLoginLoading(false);
      console.log("[login] 履歴復元完了 → ログインゲート解放", {
        progressIndex: parsed.progressIndex,
        progressMode: parsed.progressMode,
      });
      // 初回ロードかつ画面がダッシュボードのときのみ途中再開モーダルをトリガー
      if (screenRef.current === "dashboard" && parsed.progressIndex > 0) {
        setPendingProgress(parsed);
        setShowResumeModal(true);
        console.log("[resume] 途中再開モーダル表示（問題", parsed.progressIndex + 1, "から）");
      }
    };

    if (firebaseReady && db) {
      const ref = doc(db, APP_ID, userId);
      unsub = onSnapshot(
        ref,
        (snapshot) => {
          const data = snapshot.exists() ? snapshot.data() : {};
          const parsed = parseProgress(data);

          if (isFirstLoad.current) {
            isFirstLoad.current = false;
            // ローカルにより新しい情報があればマージ的に補完
            const local = parseProgress(loadLocal(userId));
            if (!snapshot.exists() && local.progressIndex >= 0) {
              openGate(local, true);
            } else {
              openGate(parsed, true);
            }
            return;
          }

          // 【ガード】クイズ解答中などの更新では再開モーダルを出さず進捗のみ同期
          setProgress(parsed);
          console.log("[sync] onSnapshot 受信（モーダル抑止・進捗のみ同期） screen=", screenRef.current);
        },
        (err) => {
          console.warn("[sync] onSnapshot エラー。LocalStorage へフォールバック", err);
          if (isFirstLoad.current) {
            isFirstLoad.current = false;
            openGate(parseProgress(loadLocal(userId)), false);
          }
        }
      );
    } else {
      // LocalStorage モード
      if (isFirstLoad.current) {
        isFirstLoad.current = false;
        openGate(parseProgress(loadLocal(userId)), false);
      }
    }

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  /* ---------- 出題開始 ---------- */
  const startQuiz = (m, startIndex = 0) => {
    const list = buildList(m, progress.history, progress.reviews);
    if (list.length === 0) {
      alert(
        m === "wrong"
          ? "前回不正解の問題はありません。"
          : m === "review"
          ? "要復習に登録された問題はありません。"
          : "出題できる問題がありません。"
      );
      return;
    }
    const idx = Math.min(startIndex, list.length - 1);
    setMode(m);
    setQuizList(list);
    setCurrentIndex(idx);
    setSelected(null);
    setIsAnswered(false);
    setScreen("quiz");
    console.log("[mode] 出題モード切替:", m, " 開始インデックス:", idx, " 問題数:", list.length);
    persist({ progressMode: m, progressIndex: idx });
  };

  /* ---------- 途中再開 ---------- */
  const handleResume = () => {
    const p = pendingProgress || progress;
    setShowResumeModal(false);
    console.log("[resume] 続きから再開:", p.progressMode, "index", p.progressIndex);
    startQuiz(p.progressMode || "all", p.progressIndex || 0);
  };

  const handleRestart = () => {
    setShowResumeModal(false);
    console.log("[resume] 最初から開始 → progressIndex を 0 にリセット");
    persist({ progressIndex: 0 });
  };

  /* ---------- 解答 ---------- */
  const handleAnswer = (label) => {
    if (isAnswered) return;
    const q = quizList[currentIndex];
    if (!q) return;
    const correct = label === q.answer;
    setSelected(label);
    setIsAnswered(true);

    const newHistory = {
      ...progress.history,
      [q.id]: {
        correct,
        selected: label,
        answeredAt: new Date().toISOString(),
      },
    };
    // 解答するたびに progressIndex を保存（途中再開用）
    const nextIndex = currentIndex + 1;
    console.log("[answer] 解答保存 Q", q.id, correct ? "正解" : "不正解", " progressIndex=", nextIndex);
    persist({
      history: newHistory,
      progressIndex: nextIndex >= quizList.length ? 0 : nextIndex,
      progressMode: mode,
    });
  };

  /* ---------- 次へ / 完走 ---------- */
  const handleNext = () => {
    if (currentIndex + 1 >= quizList.length) {
      console.log("[complete] 全問完走 → progressIndex を 0 にリセット");
      persist({ progressIndex: 0 });
      setScreen("result");
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelected(null);
    setIsAnswered(false);
  };

  /* ---------- 要復習トグル ---------- */
  const toggleReview = (qid) => {
    const cur = !!progress.reviews?.[qid];
    const newReviews = { ...progress.reviews };
    if (cur) delete newReviews[qid];
    else newReviews[qid] = true;
    console.log("[review] 要復習", cur ? "解除" : "登録", "Q", qid);
    persist({ reviews: newReviews });
  };

  /* ---------- ホームへ（途中インデックスを即保存） ---------- */
  const goHome = () => {
    if (screen === "quiz" && !isAnswered) {
      // 未解答で離脱する場合は現在地を保存
      console.log("[home] 中断 → progressIndex 保存:", currentIndex);
      persist({ progressIndex: currentIndex, progressMode: mode });
    }
    setScreen("dashboard");
    setSelected(null);
    setIsAnswered(false);
  };

  /* ---------- 集計 ---------- */
  const stats = useMemo(() => {
    const h = progress.history || {};
    const r = progress.reviews || {};
    let correct = 0,
      wrong = 0;
    QUESTIONS.forEach((q) => {
      if (h[q.id]) {
        if (h[q.id].correct) correct++;
        else wrong++;
      }
    });
    const answered = correct + wrong;
    const total = QUESTIONS.length;
    const untouched = total - answered;
    const reviewCount = QUESTIONS.filter((q) => r?.[q.id]).length;
    const catProgress = (ids) => {
      const done = ids.filter((id) => h[id]).length;
      return ids.length ? done / ids.length : 0;
    };
    return {
      correct,
      wrong,
      answered,
      untouched,
      total,
      reviewCount,
      progressRate: total ? answered / total : 0,
      correctRate: total ? correct / total : 0,
      accuracy: answered ? correct / answered : 0,
      cat1: catProgress(CAT1_IDS),
      cat2: catProgress(CAT2_IDS),
    };
  }, [progress]);

  const radarData = useMemo(
    () => [
      { metric: "総合進捗率", value: Math.round(stats.progressRate * 100) },
      { metric: "全問正解率", value: Math.round(stats.correctRate * 100) },
      { metric: "回答正確性", value: Math.round(stats.accuracy * 100) },
      { metric: "プログラム言語", value: Math.round(stats.cat1 * 100) },
      { metric: "Webアプリ", value: Math.round(stats.cat2 * 100) },
    ],
    [stats]
  );

  /* ===================== 描画 ===================== */

  // --- ログイン画面（合言葉認証が完了するまで他を一切描画しない） ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <Logo size={56} />
            <h1 className="mt-4 text-2xl font-bold tracking-tight">スマート問題集 4-7</h1>
            <p className="mt-1 text-sm text-slate-400">プログラム言語とWebアプリケーション</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-indigo-950/40 backdrop-blur">
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-300">
              <User size={16} className="text-indigo-400" />
              合言葉（ユーザーID）
            </label>
            <input
              type="text"
              value={inputPass}
              onChange={(e) => setInputPass(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin();
              }}
              placeholder="例: my-study-key"
              disabled={loginLoading}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60"
            />
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              同じ合言葉をPC・スマホで入力すれば、学習履歴と進捗が全端末で同期・復元されます。
            </p>
            {loginError && <p className="mt-2 text-xs text-rose-400">{loginError}</p>}

            <button
              onClick={handleLogin}
              disabled={loginLoading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-3 font-bold text-white shadow-lg shadow-indigo-900/40 transition hover:scale-[1.01] hover:shadow-indigo-700/40 disabled:opacity-60"
            >
              {loginLoading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  履歴を復元中...
                </>
              ) : (
                <>
                  学習をはじめる
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">
            {firebaseReady ? "クラウド同期: 有効" : "ローカル保存モード（Firebase未設定）"}
          </p>
        </div>
      </div>
    );
  }

  const currentQ = quizList[currentIndex];

  /* ---------- 共通ヘッダー ---------- */
  const Header = () => (
    <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Logo size={32} />
          <div>
            <div className="text-sm font-bold leading-tight">スマート問題集 4-7</div>
            <div className="text-[11px] text-slate-500">プログラム言語とWebアプリケーション</div>
          </div>
        </div>
        <button
          onClick={goHome}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-indigo-500 hover:text-white"
        >
          <Home size={14} />
          ホーム
        </button>
      </div>
    </header>
  );

  /* ---------- ダッシュボード ---------- */
  if (screen === "dashboard") {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Header />

        {showResumeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
              <div className="mb-3 flex items-center gap-2 text-indigo-400">
                <RefreshCw size={18} />
                <h3 className="text-base font-bold text-white">途中再開</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                前回は【問題 {(pendingProgress?.progressIndex || 0) + 1}】まで進んでいます。
                中断したモード（
                {pendingProgress?.progressMode === "wrong"
                  ? "前回不正解"
                  : pendingProgress?.progressMode === "review"
                  ? "要復習"
                  : "すべての問題"}
                モード）の続きから再開しますか？
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={handleResume}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2.5 font-bold text-white transition hover:scale-[1.01]"
                >
                  続きから再開する
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={handleRestart}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500"
                >
                  最初から始める
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
          {/* 集計サマリー */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "正解", value: stats.correct, cls: "text-emerald-400" },
              { label: "不正解", value: stats.wrong, cls: "text-rose-400" },
              { label: "未着手", value: stats.untouched, cls: "text-slate-400" },
              { label: "要復習", value: stats.reviewCount, cls: "text-amber-400" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-center"
              >
                <div className={`text-2xl font-bold ${s.cls}`}>{s.value}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">{s.label}</div>
              </div>
            ))}
          </section>

          {/* レーダーチャート */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-1 flex items-center gap-2">
              <BarChart2 size={16} className="text-sky-400" />
              <h2 className="text-sm font-bold">学習分析レーダー</h2>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: "#64748b", fontSize: 9 }}
                    stroke="#334155"
                  />
                  <Radar
                    name="達成度(%)"
                    dataKey="value"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.45}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: 8,
                      color: "#e2e8f0",
                      fontSize: 12,
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* モード選択 */}
          <section className="grid gap-3 sm:grid-cols-3">
            {[
              {
                m: "all",
                title: "すべての問題",
                desc: `全 ${QUESTIONS.length} 問`,
                icon: <BookOpen size={18} />,
              },
              {
                m: "wrong",
                title: "前回不正解のみ",
                desc: `${stats.wrong} 問`,
                icon: <X size={18} />,
              },
              {
                m: "review",
                title: "要復習のみ",
                desc: `${stats.reviewCount} 問`,
                icon: <HelpCircle size={18} />,
              },
            ].map((c) => (
              <button
                key={c.m}
                onClick={() => startQuiz(c.m, 0)}
                className="group flex flex-col items-start gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:scale-[1.01] hover:border-indigo-500 hover:bg-slate-900"
              >
                <span className="rounded-lg bg-indigo-600/20 p-2 text-indigo-300 transition group-hover:bg-indigo-600/30">
                  {c.icon}
                </span>
                <div>
                  <div className="text-sm font-bold">{c.title}</div>
                  <div className="text-xs text-slate-500">{c.desc}</div>
                </div>
              </button>
            ))}
          </section>

          {/* 問題一覧（俯瞰グリッド） */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <h2 className="mb-3 text-sm font-bold">問題一覧と解答状況</h2>
            <div className="space-y-2">
              {QUESTIONS.map((q) => {
                const h = progress.history?.[q.id];
                const rev = !!progress.reviews?.[q.id];
                const state = !h ? "untouched" : h.correct ? "correct" : "wrong";
                const badge =
                  state === "correct"
                    ? { t: "正解", c: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" }
                    : state === "wrong"
                    ? { t: "不正解", c: "bg-rose-500/15 text-rose-400 border-rose-500/30" }
                    : { t: "未着手", c: "bg-slate-700/30 text-slate-400 border-slate-600/40" };
                return (
                  <div
                    key={q.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-slate-300">
                      {q.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-200">{q.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {h?.answeredAt
                          ? `最終解答: ${new Date(h.answeredAt).toLocaleString("ja-JP", {
                              month: "numeric",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : "未解答"}
                      </div>
                    </div>
                    {rev && (
                      <span className="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                        要復習
                      </span>
                    )}
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.c}`}
                    >
                      {badge.t}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  /* ---------- 出題・解説画面 ---------- */
  if (screen === "quiz" && currentQ) {
    const isReview = !!progress.reviews?.[currentQ.id];
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Header />
        <main className="mx-auto max-w-3xl px-4 py-6">
          {/* 進捗バー */}
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>
                {currentIndex + 1} / {quizList.length} 問
              </span>
              <span>
                {mode === "all"
                  ? "すべての問題"
                  : mode === "wrong"
                  ? "前回不正解"
                  : "要復習"}
                モード
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all"
                style={{ width: `${((currentIndex + 1) / quizList.length) * 100}%` }}
              />
            </div>
          </div>

          {/* 出典バッジ + タイトル */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-indigo-500/40 bg-indigo-500/15 px-2 py-1 text-[11px] font-semibold text-indigo-300">
              {currentQ.source}
            </span>
            <span className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300">
              問題 {currentQ.id}
            </span>
            <span className="text-sm font-semibold text-slate-200">{currentQ.title}</span>
          </div>

          {/* 問題文 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-100">
              {currentQ.question}
            </p>
          </div>

          {/* 選択肢 */}
          <div className="mt-4 space-y-2.5">
            {currentQ.choices.map((c) => {
              const chosen = selected === c.label;
              const isCorrect = c.label === currentQ.answer;
              let cls =
                "border-slate-700 bg-slate-900/60 hover:border-indigo-500 hover:bg-slate-900";
              if (isAnswered) {
                if (isCorrect)
                  cls = "border-emerald-500/60 bg-emerald-500/10";
                else if (chosen) cls = "border-rose-500/60 bg-rose-500/10";
                else cls = "border-slate-800 bg-slate-900/40 opacity-70";
              }
              return (
                <button
                  key={c.label}
                  onClick={() => handleAnswer(c.label)}
                  disabled={isAnswered}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${cls} ${
                    !isAnswered ? "hover:scale-[1.005]" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      isAnswered && isCorrect
                        ? "bg-emerald-500 text-white"
                        : isAnswered && chosen
                        ? "bg-rose-500 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {isAnswered && isCorrect ? (
                      <Check size={14} />
                    ) : isAnswered && chosen ? (
                      <X size={14} />
                    ) : (
                      c.label
                    )}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-100">{c.text}</span>
                </button>
              );
            })}
          </div>

          {/* 解説 */}
          {isAnswered && (
            <div className="mt-5 space-y-4">
              {/* 正誤バナー */}
              <div
                className={`flex items-center gap-2 rounded-xl border px-4 py-3 ${
                  selected === currentQ.answer
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                }`}
              >
                {selected === currentQ.answer ? <Check size={18} /> : <X size={18} />}
                <span className="font-bold">
                  {selected === currentQ.answer ? "正解！" : "不正解"}
                </span>
                <span className="ml-auto text-sm text-slate-300">
                  正解: <span className="font-bold text-white">{currentQ.answer}</span>
                </span>
              </div>

              {/* 要復習チェックボックス */}
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <input
                  type="checkbox"
                  checked={isReview}
                  onChange={() => toggleReview(currentQ.id)}
                  className="h-4 w-4 accent-amber-500"
                />
                <span className="text-sm font-semibold text-slate-200">
                  この問題を要復習リストに登録する
                </span>
                {isReview && (
                  <span className="ml-auto rounded border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                    登録中
                  </span>
                )}
              </label>

              {/* ここが重要（レジュメ） */}
              <div className="rounded-2xl border border-sky-500/30 bg-sky-500/[0.06] p-5">
                <div className="mb-2 flex items-center gap-2 text-sky-300">
                  <BookOpen size={16} />
                  <h3 className="text-sm font-bold">ここが重要</h3>
                </div>
                <RichText text={currentQ.note} />
                {currentQ.hasLangTable && <LangTable />}
              </div>

              {/* 選択肢別解説 */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <h3 className="mb-2 text-sm font-bold text-slate-200">選択肢別の解説</h3>
                <RichText text={currentQ.choiceExp} />
              </div>

              {/* 次へ */}
              <button
                onClick={handleNext}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-3.5 font-bold text-white shadow-lg shadow-indigo-900/40 transition hover:scale-[1.01]"
              >
                {currentIndex + 1 >= quizList.length ? "結果を見る" : "次の問題へ"}
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ---------- 結果画面 ---------- */
  if (screen === "result") {
    const answeredInList = quizList.filter((q) => progress.history?.[q.id]);
    const correctInList = answeredInList.filter((q) => progress.history?.[q.id]?.correct).length;
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Header />
        <main className="mx-auto max-w-md px-4 py-12 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 shadow-lg shadow-indigo-900/50">
            <Check size={40} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold">お疲れさまでした！</h2>
          <p className="mt-2 text-slate-400">このセッションの全問題を完走しました。</p>

          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="text-5xl font-bold text-white">
              {correctInList}
              <span className="text-2xl text-slate-500"> / {quizList.length}</span>
            </div>
            <div className="mt-1 text-sm text-slate-400">正解数</div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                style={{
                  width: `${quizList.length ? (correctInList / quizList.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2.5">
            <button
              onClick={() => startQuiz(mode, 0)}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-3 font-bold text-white transition hover:scale-[1.01]"
            >
              <RefreshCw size={16} />
              もう一度（同じモード）
            </button>
            <button
              onClick={goHome}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-300 transition hover:border-slate-500"
            >
              <Home size={16} />
              ホームに戻る
            </button>
          </div>
        </main>
      </div>
    );
  }

  /* ---------- フォールバック（想定外状態でも真っ白にしない） ---------- */
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex items-center justify-center">
      <button
        onClick={goHome}
        className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
      >
        ホームに戻る
      </button>
    </div>
  );
}