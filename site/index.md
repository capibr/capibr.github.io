---
layout: home
title: Capibr
titleTemplate: Ferramentas abertas para o que só existe no Brasil
description: Bibliotecas abertas e sem dependências para validar, formatar e gerar CPF, CNPJ, IE, Pix e o que mais só existe no Brasil, com a mesma API em TypeScript, PHP, Python e Java.
markdownStyles: false
---

<HomeHero />

<DocStrip />

<HomeBento />

<section class="capi-section capi-code" aria-labelledby="capi-code-title">
<div class="capi-wrap">
<header class="capi-section-head">
<h2 id="capi-code-title" class="capi-section-title">Mesma API em TypeScript, PHP, Python e Java</h2>
<p class="capi-section-lede">Os mesmos nomes, os mesmos códigos de motivo e o mesmo resultado, conferidos pelos mesmos casos de teste. Troque de linguagem sem reaprender nada.</p>
</header>
<div class="capi-code-duo vp-doc">
<div class="capi-code-pane">
<p class="capi-code-file"><span class="capi-code-lang is-ts">TS</span> cadastro.ts</p>

```ts
import * as cpf from '@capibr/cpf';

cpf.isValid('529.982.247-25'); // true
cpf.format('52998224725');     // '529.982.247-25'
cpf.generate(true);            // CPF válido, com máscara

const r = cpf.validate('529.982.247-24');
r.reason;                      // 'bad_check_digit'
```

</div>
<div class="capi-code-pane">
<p class="capi-code-file"><span class="capi-code-lang is-php">PHP</span> Cadastro.php</p>

```php
use Capibr\Cpf\Cpf;

Cpf::isValidValue('529.982.247-25'); // true
Cpf::formatValue('52998224725');     // '529.982.247-25'
Cpf::generate(true);                 // CPF válido, com máscara

$r = Cpf::validateValue('529.982.247-24');
$r->reason?->value;                  // 'bad_check_digit'
```

</div>
<div class="capi-code-pane">
<p class="capi-code-file"><span class="capi-code-lang is-py">Python</span> cadastro.py</p>

```python
from capibr import cpf

cpf.is_valid("529.982.247-25")  # True
cpf.format("52998224725")       # '529.982.247-25'
cpf.generate(formatted=True)    # CPF válido, com máscara

r = cpf.validate("529.982.247-24")
r.reason.value                  # 'bad_check_digit'
```

</div>
<div class="capi-code-pane">
<p class="capi-code-file"><span class="capi-code-lang is-java">Java</span> Cadastro.java</p>

```java
import io.github.capibr.cpf.Cpf;

Cpf.isValid("529.982.247-25"); // true
Cpf.format("52998224725");     // "529.982.247-25"
Cpf.generate(true);            // CPF válido, com máscara

var r = Cpf.validate("529.982.247-24");
r.reason().code();             // "bad_check_digit"
```

</div>
</div>
</div>
</section>

<HomeCatalog />

<HomeQuality />
