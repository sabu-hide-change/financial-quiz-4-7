// npm install lucide-react firebase
import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { Check, X, Home, ChevronRight, List, Bookmark, BookmarkCheck, LogOut, AlertCircle } from 'lucide-react';

// ==========================================
// Firebase Configuration (本番環境のキーに書き換えてください)
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyCyo4bAZwqaN2V0g91DehS6mHmjZD5XJTc",
  authDomain: "sabu-hide-web-app.firebaseapp.com",
  projectId: "sabu-hide-web-app",
  storageBucket: "sabu-hide-web-app.firebasestorage.app",
  messagingSenderId: "145944786114",
  appId: "1:145944786114:web:0da0c2d87a9e24ca6cf75b",
  measurementId: "G-XSS72H1ZKV"
};

// ==========================================
// App & Data Configuration
// ==========================================
const APP_ID = "financial-quiz-4-7"; // 中小企業診断士 アプリ識別ID

const QUIZ_DATA = [
  {
    id: 1,
    title: "プログラム言語の概要",
    question: "プログラム言語に関する次の文中の空欄に入る語句として、最も適切なものはどれか。\n\nCPU が理解できる命令は「機械語（マシン語）」というプログラム言語で書かれた命令だが、人間が機械語を理解してプログラミングするのは至難の業である。そのため、機械語の命令を、人間がわかる単語に対応させた（　）という言語が考えられた。\n\n（　）は、機械語の命令と1対1で対応した低水準言語である。",
    options: ["C言語", "アセンブラ言語", "PHP", "CGI"],
    answerIndex: 1,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではアセンブラ言語について問われています。\nコンピュータによる情報処理は、CPUで実行されます。CPUが理解できる命令は「機械語（マシン語）」というプログラム言語で書かれた命令だけであり、機械語では、命令を0と1から構成される2進数で表します。\nしかし、人間が機械語を理解してプログラミングするのは至難の業であるため、機械語の命令を、人間がわかる単語に対応させたアセンブラ言語という言語が考えられました。\nアセンブラ言語は、機械語の命令と1対1で対応した言語です。例えば、機械語で「0101･･･」という命令を、アセンブラ言語では「ADD･･･」（足す）というような命令文で表します。アセンブラ言語で作成したプログラムを、機械語に変換することで、コンピュータが命令を実行できるようになります。\n機械語およびアセンブラ言語について理解しておきましょう。" },
      { type: "text", content: "ア ×：C言語は、アセンブラ言語よりも人間に分かりやすいプログラム言語である高水準言語の１つです。" },
      { type: "text", content: "イ ○：正しい記述です。" },
      { type: "text", content: "ウ ×：PHPは、動的にHTMLデータを生成することによって、動的なウェブページを実現することを主な目的としたプログラミング言語であり、高水準言語の１つです。" },
      { type: "text", content: "エ ×：CGIは、ウェブサーバ上でユーザプログラムを動作させるための仕組みであり、プログラム言語ではありません。" }
    ]
  },
  {
    id: 2,
    title: "言語プロセッサ1",
    question: "言語プロセッサに関する記述として、最も不適切なものはどれか。",
    options: [
      "言語プロセッサは、ソースプログラムをオブジェクトプログラムに変換する。",
      "コンパイラやインタプリタは言語プロセッサの一種である。",
      "コードジェネレータは言語プロセッサの一種であり、入出力条件や処理条件をパラメータで指定する。",
      "アセンブラ言語を実行する際には、言語プロセッサは不要である。"
    ],
    answerIndex: 3,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問では言語プロセッサについて問われています。\n言語プロセッサは、プログラムをCPUで実行する際に、プログラムを機械語に変換するソフトウェアです。\n人間がプログラム言語で作成したプログラムを「ソースプログラム」と呼びます。ソースプログラムは、元のプログラムと言う意味です。\nソースプログラムを、言語プロセッサで翻訳することで、機械語に変換します。言語プロセッサが作成した翻訳後のプログラムのことを「オブジェクトプログラム」と呼びます。オブジェクトプログラムは、目的のプログラムという意味です。\n言語プロセッサには、コンパイラ、インタプリタ、コードジェネレータ、アセンブラなどがあります。\n言語プロセッサの概要について理解しておきましょう。" },
      { type: "text", content: "ア ○：正しい記述です。" },
      { type: "text", content: "イ ○：正しい記述です。コンパイラとインタプリタは、どちらも言語プロセッサですが、翻訳のタイミングが異なります。" },
      { type: "text", content: "ウ ○：正しい記述です。コードジェネレータは、入出力条件や処理条件をパラメータで指定することによって、処理内容ごとのプログラムを最適化して生成します。詳細な手続きを記述する必要がないため、プログラムの生成や修正が容易という特徴があります。" },
      { type: "text", content: "エ ×：CPUが直接理解できるのは機械語だけであるため、アセンブラ言語を実行する際にも、言語プロセッサが必要です。アセンブラ言語を機械語に翻訳する言語プロセッサをアセンブラと呼びます。" }
    ]
  },
  {
    id: 3,
    title: "言語プロセッサ2",
    question: "言語プロセッサに関する記述として、最も適切なものはどれか。",
    options: [
      "インタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行する。インタプリタ型のプログラム言語として代表的なものにCOBOLがある。",
      "インタプリタは作成中のプログラムでも実行することが可能である。",
      "コンパイラはソースコードをオブジェクトコードに一括変換するのでインタプリタに比べて実行速度は速い。コンパイラ型のプログラム言語として代表的なものにJavaScriptがある。",
      "コンパイラ型よりインタプリタ型のプログラム言語の方が、大規模なプログラムの開発に向いている。"
    ],
    answerIndex: 1,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではコンパイラやインタプリタについて問われています。\nコンパイラは、プログラムを一括して機械語に翻訳する言語プロセッサです。\nコンパイラは、コンピュータがプログラムを実行する際には、既に機械語となっているため、実行速度が速いというメリットがあります。一方、プログラムの開発や修正のたびに、コンパイルをする必要があるため、プログラムの開発や修正の手間がかかるというデメリットがあります。\nインタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行する言語プロセッサです。\nインタプリタは、プログラムを翻訳しながら実行するため、実行速度が遅いというデメリットがあります。一方、作成中のプログラムをいつでも実行できるため、プログラム作成や修正作業が簡単というメリットがあります。\nコンパイラおよびインタプリタの特徴について理解しておきましょう。" },
      { type: "text", content: "ア ×：インタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行しますが、COBOLはコンパイラ型のプログラム言語です。" },
      { type: "text", content: "イ ○：インタプリタは、プログラムを一行ずつ機械語に翻訳しながら実行するため、作成中のプログラムでも実行することが可能です。" },
      { type: "text", content: "ウ ×：コンパイラはソースコードをオブジェクトコードに一括変換し、インタプリタに比べて実行速度は速くなることについては、記述は適切です。ただし、JavaScriptはインタプリタ型のプログラム言語です。" },
      { type: "text", content: "エ ×：コンパイラの方がインタプリタに比べてプログラムの実行速度が速いことから、インタプリタ型よりもコンパイラ型のプログラム言語の方が、大規模なプログラムの開発に向いています。" }
    ]
  },
  {
    id: 4,
    title: "手続き型言語",
    question: "プログラム言語の手続き型言語に関する記述として、最も適切なものはどれか。",
    options: [
      "手続き型言語には、コンパイラ型とインタプリタ型の言語がある。",
      "代表的な手続き型言語には、COBOL、C言語、FORTRAN、Javaなどがある。",
      "C言語は、事務処理用に広く使われ、主にメインフレームにて使用されてきた。",
      "FORTRANは、科学技術計算に用いられるインタプリタ型のプログラム言語である。"
    ],
    answerIndex: 0,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問では手続き型のプログラム言語について問われています。\n手続き型の言語では、処理の順番に沿って1つずつ命令を記述します。\n代表的な手続き型言語には、COBOL、C言語、FORTRAN、BASICなどがあります。\nCOBOLは、事務処理用に広く使われている言語であり、古くからメインフレームで使われています。\nC言語は、ISO（国際標準化機構）やJIS（日本産業規格）で標準として採用されている、広く普及している手続き型言語です。UNIXもC言語で記述されています。\nFORTRANは、科学技術計算に向いています。\nBASICは、初心者向けのインタプリタ型の言語です。\n手続き型言語の種類と内容について理解しておきましょう。" },
      { type: "text", content: "ア ○：手続き型言語には、コンパイラ型とインタプリタ型の言語があります。" },
      { type: "text", content: "イ ×：Javaは手続き型のプログラム言語ではありません。" },
      { type: "text", content: "ウ ×：記述はCOBOLについての説明です。" },
      { type: "text", content: "エ ×：FORTRANは、科学技術計算に用いられますが、コンパイラ型のプログラム言語です。" }
    ]
  },
  {
    id: 5,
    title: "非手続き型言語",
    question: "プログラム言語の非手続き型言語に関する記述として、最も適切なものはどれか。",
    options: [
      "C++、Java、SQLは、非手続き型のオブジェクト指向言語である。",
      "Javaのソースプログラムをコンパイルした後の中間コードは特定のCPUに依存せずに実行できる。",
      "C言語は手続き型、C++は非手続き型であるが、どちらもオブジェクト指向言語である。",
      "Javaは、データベースへの問合せなどの操作を行うために開発された言語である。"
    ],
    answerIndex: 1,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問では非手続き型のプログラム言語について問われています。\n非手続き型の言語は、細かい処理手順をあまり意識せずに、実現したい機能を中心に記述します。\n代表的な非手続き型言語には、「C++」や「Java」などのオブジェクト指向言語があります。\nC++は、C言語にオブジェクト指向の特徴を加えた言語です。オブジェクト指向では、データとそれを操作する処理を一体化します。これによって、オブジェクトを部品のように組み合わせて開発することができます。\nJavaは、C++で導入されたオブジェクト指向を、さらに強化したオブジェクト指向言語です。Javaから派生した様々な技術は、インターネット上のアプリケーションで広く用いられています。\nSQL言語は、データベースへの問合せなどの操作を行う言語であり、非手続き型言語に分類されます。\n手続き型言語の種類と内容について理解しておきましょう。\nなお、非手続き型言語も含めた、主なプログラミング言語についてまとめると、次の表のようになります。確認しておきましょう。" },
      {
        type: "table",
        headers: ["分類", "言語", "特徴"],
        rows: [
          ["低水準言語", "機械語", "命令を0と1から構成される2進数で表す。"],
          ["低水準言語", "アセンブラ", "機械語の命令を、人間がわかる単語に対応させた。"],
          ["手続き型", "COBOL", "事務処理用に古くからメインフレームで使われた。"],
          ["手続き型", "C言語", "UNIXの開発で用いられた。"],
          ["手続き型", "FORTRAN", "科学技術計算向けの言語。"],
          ["手続き型", "BASIC", "コンピュータ教育用に開発された。"],
          ["非手続き型", "C++", "C言語にオブジェクト指向の特徴を加えた言語。"],
          ["非手続き型", "C#", "C/C++をもとに拡張したオブジェクト指向言語。"],
          ["非手続き型", "Java", "インターネット上のアプリケーションで広く用いられた。"],
          ["(第4世代)", "SQL", "データベースの操作を行う。"],
          ["スクリプト言語", "Perl", "テキスト処理に優れたインタプリタ型言語。"],
          ["スクリプト言語", "JavaScript", "Webページに動きや機能を埋め込む。"],
          ["スクリプト言語", "PHP", "動的なWebページを作成できる。"],
          ["スクリプト言語", "Python", "AI・機械学習の開発、データ解析等幅広く活用。"],
          ["スクリプト言語", "Ruby", "Webサイト等で広く活用。"]
        ]
      },
      { type: "text", content: "ア ×：SQLは、非手続き型言語に分類されますが、オブジェクト指向言語ではありません。" },
      { type: "text", content: "イ ○：正しい記述です。Javaは特定のOSやCPUに依存しないことが特徴です。" },
      { type: "text", content: "ウ ×：C言語は手続き型言語ですが、オブジェクト指向言語ではありません。" },
      { type: "text", content: "エ ×：SQLの説明に関する記述です。" }
    ]
  },
  {
    id: 6,
    title: "プログラミング言語の種類",
    question: "プログラム言語に関する次の文中の空欄Ａ～Ｃに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\nプログラム言語の第1世代言語は、機械語であり、第2世代言語は（　Ａ　）である。さらに、（　Ｂ　）は第3世代言語と呼ばれ、第4世代言語の代表例は（　Ｃ　）である。",
    options: [
      "Ａ：アセンブラ言語　Ｂ：手続き型言語　Ｃ：SQL言語",
      "Ａ：アセンブラ言語　Ｂ：オブジェクト指向言語　Ｃ：非手続き型言語",
      "Ａ：手続き型言語　Ｂ：非手続き型言語　Ｃ：SQL言語",
      "Ａ：手続き型言語　Ｂ：SQL言語　Ｃ：マークアップ言語"
    ],
    answerIndex: 0,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではプログラム言語の「世代」について問われています。\n機械語を第1世代、アセンブラ言語を第2世代、手続き型言語を第3世代の言語と呼ばれます。\nそして、第4世代言語は、エンドユーザが対話的に使用できる言語であり、代表例はSQL言語です。第3世代言語まではコンピュータの専門家が使うもので、第4世代言語はユーザが自分の要求を実行できるという位置付けとなっています。\nプログラム言語の「世代」について理解しておきましょう。" },
      { type: "text", content: "A：アセンブラ言語\n第2世代言語は、アセンブラ言語です。" },
      { type: "text", content: "B：手続き型言語\n第3世代言語は、手続き型言語です。機械語やアセンブラ言語に比べて、人間に理解しやすい表現になっています。" },
      { type: "text", content: "C：SQL言語\n第4世代言語は、プログラミング言語のうち、アプリケーションの使用者となるエンドユーザが自ら開発できるように設計されたプログラミング言語の総称です。第4世代言語は「4GL」とも呼ばれます。\nなお、マークアップ言語は、文章の構造や見た目を指定するためのプログラム言語です。代表的なマークアップ言語には、HTMLとXMLがあります。" }
    ]
  },
  {
    id: 7,
    title: "Webアプリケーションの構成",
    question: "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    options: [
      "Webサーバとデータベースは、物理的に別々のコンピュータで稼働させる必要がある。",
      "業務処理の変更のたびに、Webアプリケーションを動作させるためのプログラムを配布して、クライアント端末にインストールする必要がある。",
      "業務処理はサーバ側で実行し，クライアントはHTML文書を読み込み、その結果を画面に表示する。",
      "クライアント端末に、WebサーバからのHTTP要求を待ち受けるサービスを常駐させておく必要がある。"
    ],
    answerIndex: 2,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではWebアプリケーションの構成について問われています。\nWebアプリケーションは、Web上で実行されるアプリケーションであり、多くの場合、3階層の構成で実行されます。その階層は、Webブラウザ、Webサーバ、データベースです。\nWebブラウザは、利用者のコンピュータで実行される、Webページを表示するためのソフトウェアです。\nWebサーバでは、Webページの基になるHTML文書を管理します。クライアントのWebブラウザからの要求に応えて、HTML文書を送信します。\nデータベース層では、各種のデータを一元的に管理し、Webサーバ上のプログラムからの要求に応えて、データの入力や変更、検索などを行います。\nWebアプリケーションの構成について理解しておきましょう。" },
      { type: "text", content: "ア ×：Webサーバとデータベースを、物理的に同じコンピュータ上で稼働させることも可能です。" },
      { type: "text", content: "イ ×：Webアプリケーションでは、クライアント端末にはWebブラウザが必要ですが、業務処理の変更などに際して、別途プログラムをインストールする必要はありません。" },
      { type: "text", content: "ウ ○：正しい記述です。業務処理は、Webサーバ層やデータベース層にて行われます。" },
      { type: "text", content: "エ ×：Webサーバ側に、クライアントであるWebブラウザからのHTTP要求を待ち受けるサービスを常駐させておく必要があります。" }
    ]
  },
  {
    id: 8,
    title: "Web アプリケーションの処理形態1",
    question: "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    options: [
      "HTMLで記述されたプログラムはWebサーバ上で処理され、その結果がインターネットを経由してクライアントに送り届けられる。",
      "JSPは、Javaによるサーバサイドアプリケーションを実現するためのテクノロジである。",
      "ASP（Active Server Pages）は、Webサーバから外部のプログラムを実行する仕組みの1つである。",
      "Perlはテキスト処理などに利用されるコンパイラ型のプログラム言語で、Webアプリケーションの作成にも利用される。"
    ],
    answerIndex: 1,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではWebアプリケーションの処理形態について問われています。\nWebアプリケーションの3階層構成では、プログラムをWebブラウザで実行する方法と、Webサーバで実行する方法があります。\nプログラムをWebサーバで実行する方法を「サーバサイドアプリケーション」、プログラムをクライアントのWebブラウザで実行する方法を「クライアントサイドアプリケーション」と呼びます。\nサーバサイドアプリケーションを作成するには、ASP（Active Server Pages）やJSP（Java Server Pages）といったプログラム言語や、CGI（Common Gateway Interface）というWebサーバから外部のプログラムを実行する仕組みを使用します。\nサーバサイドアプリケーションについて理解しておきましょう。" },
      { type: "text", content: "ア ×：HTMLで記述されたプログラムはクライアントのWebブラウザにて実行されます。" },
      { type: "text", content: "イ ○：正しい記述です。JSPを使用すれば、様々なHTMLを動的に生成するプログラムを開発することができ、これらのプログラムをWebサーバ上で実行することで、Webアプリケーションを実現することができます。" },
      { type: "text", content: "ウ ×：CGIの説明に関する記述です。" },
      { type: "text", content: "エ ×：Perlはテキスト処理などに利用されるプログラム言語で、Webアプリケーションの作成にも利用されますが、インタプリタ型の言語です。" }
    ]
  },
  {
    id: 9,
    title: "Web アプリケーションの処理形態2",
    question: "Webアプリケーションに関する記述として、最も適切なものはどれか。",
    options: [
      "クライアントサイドアプリケーションは、クライアントであるWebブラウザでプログラムを実行する形態であり、Webサーバの負荷を軽減することができる。",
      "JavaScriptは、Java言語で作成したプログラムをWebブラウザで実行するものであり、Webサーバ上からダウンロードして、Webブラウザ上で実行される。",
      "Javaアプレットで記述されたプログラムは、Webサーバに格納されており、クライアントからの要求に応じて、Webサーバ上で実行され、処理結果をWebブラウザに送信する。",
      "PHPは、クライアントサイドアプリケーションを実現するプログラム言語である。"
    ],
    answerIndex: 0,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではWebアプリケーションのクライアントサイドアプリケーションについて問われています。\nクライアントサイドアプリケーションは、クライアントであるWebブラウザでプログラムを実行する形態です。\nクライアントサイドアプリケーションを作成するには、JavaScriptやJavaアプレットなどの言語を使用します。\nJavaScriptは、Webページに動きや機能を埋め込むためのスクリプト言語です。\nJavaアプレットは、Java言語で作成したプログラムを、Webブラウザで実行するものです。Webページを表示する際に、Webサーバ上からJavaアプレットがダウンロードされ、ブラウザ上で実行されます。\nクライアントサイドアプリケーションについて理解しておきましょう。" },
      { type: "text", content: "ア ○：正しい記述です。全てのアプリケーションの処理をサーバーサイドで行うと、頻繁にネットワークの通信が発生するため処理が遅くなるとともに、Webサーバの負荷が高くなるという問題があります。" },
      { type: "text", content: "イ ×：JavaScriptは、Webブラウザ上で実行されますが、Webページに動きや機能を埋め込むためのスクリプト言語であり、ダウンロードして実行するものではありません。また、JavaScriptは、構造はJava言語に似ていますが、直接Java言語との関係はありません。" },
      { type: "text", content: "ウ ×：Javaアプレットは、Webサーバからクライアントにダウンロードされ、ブラウザ上で実行されます。" },
      { type: "text", content: "エ ×：PHPは、動的サービスを作成するためのプログラミング言語で、データベースを操作する命令があらかじめ組み込まれているのが特徴です。PHPで作成したプログラムは、Webサーバ上で実行されます。" }
    ]
  },
  {
    id: 10,
    title: "マークアップ言語",
    question: "マークアップ言語に関する記述として、最も不適切なものはどれか。",
    options: [
      "HTMLでは、タグと呼ばれる文字列を記述することで、リンクや色を指定することができる。",
      "HTMLで作成した文書は、バイナリ－ファイルであるHTMLファイルとして保存される。",
      "HTMLでは使用できるタグは決められているが、XMLでは独自のタグを作ることができる。",
      "XMLは、ネットワーク上でのデータ交換に使用され、電子商取引にも利用されている。"
    ],
    answerIndex: 1,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではマークアップ言語について問われています。\nマークアップ言語は、文章の構造や見た目を指定するためのプログラム言語です。マークアップ言語では、元の文章と一緒に、「タグ」という文字列を記述することで、文章の構造や見た目を指定することができます。代表的なマークアップ言語には、HTMLとXMLがあります。\nHTMLは、Webページを記述する言語です。HTMLでは、タグを使うことで、文章の中にリンクや見出しなどを埋め込むことができます。\nXMLは、独自のタグを作ることができるマークアップ言語です。HTMLでは、タグの意味はあらかじめ決まっていましたが、XMLではタグを自由に定義できることが特長です。XMLは、タグを自由に定義できるという特長を生かして、電子商取引など、異なるアプリケーション間でデータのやり取りをすることに良く使われます。\nマークアップ言語について理解しておきましょう。" },
      { type: "text", content: "ア ○：正しい記述です。HTMLでは、タグを利用して、リンクや色、見出しの指定などができます。" },
      { type: "text", content: "イ ×：HTMLで作成した文書は、テキストファイルとして保存されます。そのため、テキストエディタで表示や編集が可能です。" },
      { type: "text", content: "ウ ○：XMLではタグを自由に定義することができ、任意のマークアップ言語を作ることができます。このように、言語を定義するための上位の言語はメタ言語と呼ばれます。" },
      { type: "text", content: "エ ○：XMLによる電子商取引では、取引相手と共通のタグを使う必要があるため、多くの企業との取引をする場合は、あらかじめ業界で標準化されたタグがあると便利です。様々な業界で、XMLのタグの標準化をする取組みが行われています。" }
    ]
  },
  {
    id: 11,
    title: "XML",
    question: "XMLに関する記述として、最も適切なものはどれか。",
    options: [
      "SGMLは、XMLを拡張したものであり、論理構造を持った文書の作成に用いられる。",
      "XSLは、XMLをベースとしており、スマートフォン向けブラウザに対応したホームページの記述によく利用される。",
      "XBRLは、XMLベースの言語であり、医療業界におけるデータ交換の促進を目的として開発された。",
      "ebXMLは、SOAPを拡張した規格であり、電子商取引における標準技術の策定を目的としている。"
    ],
    answerIndex: 3,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではXMLに関連する言語や規格などについて問われています。\nSGMLは、マークアップ言語の１つであり、タグを自由に定義できるメタ言語です。HTMLやXMLの基になっています。\nXSLは、XML文書の見た目や表示スタイルを指定するための言語です。\nXBRLは、財務諸表の作成・流通の効率化や再利用が促進されるように標準化されたXMLベースの言語です。\nebXMLは、世界規模での電子商取引に使われる標準技術の策定を目的とした団体およびその規格であり、業種や規模、国家に関係なく、あらゆる組織が利用できることを目的としています。\nXMLに関連する内容について理解しておきましょう。" },
      { type: "text", content: "ア ×：SGMLはXMLを拡張した言語ではなく、むしろXMLの源流に位置付けされます。" },
      { type: "text", content: "イ ×：XSLを用いて、XML文書の見栄えを変化させることができますが、特にスマートフォンを意識したものではありません。" },
      { type: "text", content: "ウ ×：XBRLは、XMLを財務情報の交換に応用した言語であり、医療業界のデータ交換を目的として開発されたものではありません。" },
      { type: "text", content: "エ ○：ebXMLは、SOAPを拡張したメッセージ構造を使用しています。SOAPとは、アプリケーション間の通信を行うためのプロトコルであり、Webサービスを構成する技術の１つです。" }
    ]
  },
  {
    id: 12,
    title: "Webサービス",
    question: "Webサービスに関して、次のa～cの説明と、その説明に適する用語の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\na　Webサービスを登録・検索するためのシステム\nb　Webサービスを呼び出すためのインタフェース情報\nc　WebサービスのメッセージをHTTPで交換する通信規約",
    options: [
      "a：UDDI　b：WSDL　c：SOAP",
      "a：WSDL　b：UDDI　c：SOAP",
      "a：SOA 　b：WSDL　c：UDDI",
      "a：UDDI　b：SOA 　c：WSDL"
    ],
    answerIndex: 0,
    explanation: [
      { type: "text", content: "【ここが重要】\n本問ではWebサービスについて問われています。\nWebサービスは、インターネットに分散したアプリケーション同士を連携するための仕組みです。\nWebサービスは、XML、SOAP、WSDL、UDDI の4つの技術から構成されています。\nXMLは、アプリケーション間でデータをやり取りする際に使用される言語です。\nSOAPは、アプリケーション間の通信を行うためのプロトコルです。\nWSDLは、Webサービスのインタフェースを記述したものです。これは、Webサービスの内容や入出力のデータ型などが書かれたXML文書となっています。\nUDDIは、Webサービスを検索するためのシステムです。\nWebサービスの技術について理解しておきましょう。" },
      { type: "text", content: "a：UDDI\nUDDIは、インターネット上のWebサービスの電話帳のようなもので、各社の様々なWebサービスを登録しておき、Webサービスの利用者が検索できるようにするものです。" },
      { type: "text", content: "b：WSDL\nWSDLは、そのWebサービスがどのような機能を持つのか、それを利用するためにはどのような要求をすればいいのか、などを記述する方法が定義されています。なお、SOAとは、サービス指向アーキテクチャのことであり、アプリケーションを部品化して、それらを組み合わせることでシステムを構成するアーキテクチャ（設計思想）です。" },
      { type: "text", content: "c：SOAP\nSOAPは、プログラム同士がネットワーク経由でメッセージを交換するプロトコル（通信規約）であり、下位プロトコルとしてHTTPを利用することができます。" }
    ]
  }
];

// Initialize Firebase (Error handling for invalid config during dev)
let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (e) {
  console.warn("Firebase config not fully applied yet. App will run but not sync.", e);
}

// ==========================================
// Main React Component
// ==========================================
export default function App() {
  const [authKey, setAuthKey] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("home"); // "home", "quiz", "history"
  const [quizMode, setQuizMode] = useState("all"); // "all", "wrong", "review"
  
  // App Data State
  const [userData, setUserData] = useState({
    answers: {}, // { questionId: boolean (true = correct, false = wrong) }
    review: {},  // { questionId: boolean }
    progressIndex: 0,
    progressMode: "all"
  });

  // Quiz Execution State
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // ------------------------------------------
  // Firebase Data Fetching
  // ------------------------------------------
  const loadUserData = async (key) => {
    setLoading(true);
    try {
      if (db && key) {
        console.log("Fetching user data for:", key);
        const docRef = doc(db, APP_ID, key);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData({
            answers: data?.answers || {},
            review: data?.review || {},
            progressIndex: data?.progressIndex || 0,
            progressMode: data?.progressMode || "all"
          });
        } else {
          // Initialize new user
          await setDoc(docRef, { answers: {}, review: {}, progressIndex: 0, progressMode: "all" });
        }
      }
      setIsLoggedIn(true);
    } catch (error) {
      console.error("Firebase load error:", error);
      alert("データの読み込みに失敗しました。ローカルモードで開始します。");
      setIsLoggedIn(true); // Proceed without sync if error
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (authKey.trim()) {
      loadUserData(authKey.trim());
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAuthKey("");
    setUserData({ answers: {}, review: {}, progressIndex: 0, progressMode: "all" });
    setView("home");
  };

  // ------------------------------------------
  // Firebase Data Saving
  // ------------------------------------------
  const syncToFirebase = async (updates) => {
    if (!db || !authKey) return;
    try {
      const docRef = doc(db, APP_ID, authKey);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error("Firebase sync error:", error);
    }
  };

  const updateAnswersAndSave = (qId, isCorrect) => {
    const newAnswers = { ...userData.answers, [qId]: isCorrect };
    setUserData(prev => ({ ...prev, answers: newAnswers }));
    syncToFirebase({ [`answers.${qId}`]: isCorrect });
  };

  const toggleReviewAndSave = (qId) => {
    const isReviewed = !userData.review[qId];
    const newReview = { ...userData.review, [qId]: isReviewed };
    setUserData(prev => ({ ...prev, review: newReview }));
    syncToFirebase({ [`review.${qId}`]: isReviewed });
  };

  const saveProgress = async (index, mode) => {
    console.log("Saving progress:", { index, mode });
    setUserData(prev => ({ ...prev, progressIndex: index, progressMode: mode }));
    syncToFirebase({ progressIndex: index, progressMode: mode });
  };

  // ------------------------------------------
  // Quiz Logic
  // ------------------------------------------
  const getFilteredQuestions = (mode) => {
    switch (mode) {
      case "wrong":
        return QUIZ_DATA.filter(q => userData.answers[q.id] === false);
      case "review":
        return QUIZ_DATA.filter(q => userData.review[q.id] === true);
      case "all":
      default:
        return [...QUIZ_DATA];
    }
  };

  const startQuiz = (mode, resume = false) => {
    const targetMode = resume ? userData.progressMode : mode;
    const questions = getFilteredQuestions(targetMode);
    
    if (questions.length === 0) {
      alert("対象の問題がありません。");
      return;
    }

    setQuizMode(targetMode);
    setCurrentQuestions(questions);
    
    const startIndex = resume ? userData.progressIndex : 0;
    setCurrentIndex(startIndex);
    
    if (!resume) {
      saveProgress(0, targetMode);
    }
    
    setSelectedOption(null);
    setShowExplanation(false);
    setView("quiz");
  };

  const handleAnswerClick = (index) => {
    if (showExplanation) return;
    
    setSelectedOption(index);
    setShowExplanation(true);
    
    const currentQ = currentQuestions[currentIndex];
    const isCorrect = index === currentQ.answerIndex;
    updateAnswersAndSave(currentQ.id, isCorrect);
    saveProgress(currentIndex, quizMode); // Save current state
  };

  const handleNext = () => {
    if (currentIndex + 1 < currentQuestions.length) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSelectedOption(null);
      setShowExplanation(false);
      saveProgress(nextIndex, quizMode);
      window.scrollTo(0, 0);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    alert("お疲れ様でした！すべての問題を解き終わりました。");
    saveProgress(0, "all"); // Reset progress
    setView("home");
  };

  const returnHome = () => {
    saveProgress(currentIndex, quizMode); // Save progress just in case
    setView("home");
  };

  // ------------------------------------------
  // Render Helpers
  // ------------------------------------------
  const calculateStats = () => {
    const total = QUIZ_DATA.length;
    const answeredCount = Object.keys(userData.answers || {}).length;
    const correctCount = Object.values(userData.answers || {}).filter(v => v === true).length;
    return { total, answeredCount, correctCount };
  };

  // ------------------------------------------
  // Views
  // ------------------------------------------
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
          <h1 className="text-2xl font-bold text-slate-800 text-center mb-6">
            中小企業診断士 経営情報システム<br />
            <span className="text-lg text-slate-600">4-7 プログラム言語とWebアプリケーション</span>
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">合言葉 (ユーザーID)</label>
              <input
                type="text"
                value={authKey}
                onChange={(e) => setAuthKey(e.target.value)}
                placeholder="PC・スマホ共通のキーを入力"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-bold transition-colors ${loading ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {loading ? "読み込み中..." : "学習を始める"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 font-medium">Loading...</div>;
  }

  // --- Home View ---
  if (view === "home") {
    const stats = calculateStats();
    const hasProgress = userData.progressIndex > 0;

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex justify-between items-start">
            <h1 className="text-2xl font-bold text-slate-800">
              4-7 プログラム言語とWebアプリケーション
            </h1>
            <button onClick={handleLogout} className="text-slate-500 hover:text-slate-700 p-2">
              <LogOut size={20} />
            </button>
          </div>

          {/* Stats Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center text-center">
            <div>
              <p className="text-sm text-slate-500">収録問題</p>
              <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">解答済み</p>
              <p className="text-2xl font-bold text-blue-600">{stats.answeredCount}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">正解数</p>
              <p className="text-2xl font-bold text-green-600">{stats.correctCount}</p>
            </div>
          </div>

          {/* Resume Prompt */}
          {hasProgress && (
            <div className="bg-orange-50 border border-orange-200 p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center text-orange-800">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <p className="font-medium text-sm md:text-base">
                  前回は【問題{userData.progressIndex + 1}】まで進んでいます。<br className="hidden md:block" />
                  モード: {userData.progressMode === 'all' ? 'すべての問題' : userData.progressMode === 'wrong' ? '前回不正解のみ' : '要復習のみ'}
                </p>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={() => startQuiz(userData.progressMode, false)}
                  className="px-4 py-2 text-sm bg-white border border-orange-300 text-orange-700 rounded-lg hover:bg-orange-100 whitespace-nowrap flex-1"
                >
                  最初から
                </button>
                <button
                  onClick={() => startQuiz(userData.progressMode, true)}
                  className="px-4 py-2 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-bold whitespace-nowrap flex-1"
                >
                  続きから再開
                </button>
              </div>
            </div>
          )}

          {/* Modes */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-700 mb-2">出題モード</h2>
            <button
              onClick={() => startQuiz("all")}
              className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all text-left"
            >
              <div>
                <p className="font-bold text-slate-800">すべての問題</p>
                <p className="text-sm text-slate-500 mt-1">全{QUIZ_DATA.length}問を出題します</p>
              </div>
              <ChevronRight className="text-slate-400" />
            </button>

            <button
              onClick={() => startQuiz("wrong")}
              className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-red-400 hover:shadow-md transition-all text-left"
            >
              <div>
                <p className="font-bold text-slate-800">前回不正解の問題のみ</p>
                <p className="text-sm text-slate-500 mt-1">弱点を克服しましょう</p>
              </div>
              <ChevronRight className="text-slate-400" />
            </button>

            <button
              onClick={() => startQuiz("review")}
              className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-yellow-400 hover:shadow-md transition-all text-left"
            >
              <div>
                <p className="font-bold text-slate-800">要復習の問題のみ</p>
                <p className="text-sm text-slate-500 mt-1">チェックをつけた問題を解き直します</p>
              </div>
              <ChevronRight className="text-slate-400" />
            </button>
          </div>

          {/* History */}
          <button
            onClick={() => setView("history")}
            className="w-full flex items-center justify-center p-4 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors font-bold mt-4"
          >
            <List className="mr-2 w-5 h-5" /> 学習履歴を見る
          </button>
        </div>
      </div>
    );
  }

  // --- History View ---
  if (view === "history") {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center mb-6">
            <button onClick={() => setView("home")} className="p-2 mr-2 bg-white rounded-lg shadow-sm text-slate-600 hover:text-slate-800 border border-slate-200">
              <Home size={20} />
            </button>
            <h1 className="text-2xl font-bold text-slate-800">学習履歴</h1>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {QUIZ_DATA.map((q, idx) => {
              const isCorrect = userData.answers[q.id];
              const isReviewed = userData.review[q.id];
              return (
                <div key={q.id} className={`p-4 border-b border-slate-100 flex items-center justify-between hover:bg-slate-50 ${idx === QUIZ_DATA.length - 1 ? 'border-none' : ''}`}>
                  <div className="flex-1 pr-4">
                    <p className="text-xs font-bold text-slate-400 mb-1">問題 {q.id}</p>
                    <p className="text-sm text-slate-700 font-medium line-clamp-1">{q.title}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    {isReviewed && <BookmarkCheck className="text-yellow-500 w-5 h-5" />}
                    <div className={`w-20 text-center text-xs font-bold py-1 px-2 rounded-full ${isCorrect === true ? 'bg-green-100 text-green-700' : isCorrect === false ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>
                      {isCorrect === true ? "正解" : isCorrect === false ? "不正解" : "未解答"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // --- Quiz View ---
  if (view === "quiz") {
    const currentQ = currentQuestions[currentIndex];
    const isReviewed = userData.review[currentQ?.id] || false;

    if (!currentQ) return <div className="p-8 text-center">Loading Question...</div>;

    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        {/* Header (Sticky) */}
        <div className="sticky top-0 bg-white border-b border-slate-200 z-10 px-4 py-3 shadow-sm flex items-center justify-between">
          <button onClick={returnHome} className="p-2 text-slate-500 hover:text-slate-800 rounded-md">
            <Home size={20} />
          </button>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-500 mb-0.5">問題 {currentIndex + 1} / {currentQuestions.length}</p>
            <h2 className="text-sm font-bold text-slate-800 max-w-[200px] md:max-w-xs truncate">{currentQ.title}</h2>
          </div>
          <button 
            onClick={() => toggleReviewAndSave(currentQ.id)}
            className={`p-2 rounded-md flex items-center ${isReviewed ? 'text-yellow-600 bg-yellow-50' : 'text-slate-400 hover:bg-slate-100'}`}
            title="要復習チェック"
          >
            <Bookmark size={20} className={isReviewed ? "fill-current" : ""} />
          </button>
        </div>

        <div className="max-w-3xl mx-auto p-4 md:p-6 mt-4">
          {/* Question Box */}
          <div className="bg-white p-5 md:p-8 rounded-xl shadow-sm border border-slate-200 mb-6">
            <p className="text-slate-800 text-base md:text-lg leading-relaxed whitespace-pre-wrap font-medium">
              {currentQ.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3 mb-8">
            {currentQ.options.map((option, idx) => {
              let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ";
              let icon = null;

              if (!showExplanation) {
                btnClass += "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50 text-slate-700";
              } else {
                if (idx === currentQ.answerIndex) {
                  btnClass += "border-green-500 bg-green-50 text-green-800 font-bold shadow-sm";
                  icon = <Check className="text-green-600 ml-auto flex-shrink-0" />;
                } else if (idx === selectedOption) {
                  btnClass += "border-red-400 bg-red-50 text-red-800";
                  icon = <X className="text-red-500 ml-auto flex-shrink-0" />;
                } else {
                  btnClass += "border-slate-100 bg-slate-50 text-slate-400 opacity-70";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswerClick(idx)}
                  disabled={showExplanation}
                  className={btnClass}
                >
                  <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-sm font-bold mr-4 flex-shrink-0 shadow-sm text-slate-600">
                    {String.fromCharCode(12450 + idx)} {/* ア, イ, ウ, エ */}
                  </span>
                  <span className="leading-relaxed">{option}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          {/* Explanation Area */}
          {showExplanation && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
                <div className={`px-6 py-3 font-bold text-white flex items-center ${selectedOption === currentQ.answerIndex ? 'bg-green-500' : 'bg-red-500'}`}>
                  {selectedOption === currentQ.answerIndex ? (
                    <><Check className="mr-2" /> 正解！</>
                  ) : (
                    <><X className="mr-2" /> 不正解</>
                  )}
                </div>
                
                <div className="p-6 md:p-8 space-y-6 bg-blue-50/30">
                  {currentQ.explanation.map((block, idx) => {
                    if (block.type === "text") {
                      return (
                        <p key={idx} className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                          {block.content}
                        </p>
                      );
                    } else if (block.type === "table") {
                      return (
                        <div key={idx} className="overflow-x-auto my-4 border border-slate-300 rounded-lg shadow-sm">
                          <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                              <tr className="bg-slate-200 text-slate-800">
                                {block.headers.map((h, i) => (
                                  <th key={i} className="p-3 border-b border-slate-300 font-bold text-sm">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {block.rows.map((row, rowIdx) => (
                                <tr key={rowIdx} className="bg-white border-b border-slate-200 hover:bg-slate-50 transition-colors">
                                  {row.map((cell, cellIdx) => (
                                    <td key={cellIdx} className="p-3 text-sm text-slate-700 font-medium">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>

              {/* Next Action Button */}
              <button
                onClick={handleNext}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center text-lg"
              >
                {currentIndex + 1 < currentQuestions.length ? (
                  <>次の問題へ <ChevronRight className="ml-2" /></>
                ) : (
                  <>結果を完了する <Check className="ml-2" /></>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}