// Formata todos os indicadores com separadores e casas decimais do padrão brasileiro.
const formatadorNumero = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD"
});

// Mantém as escolhas atuais dos três filtros.
const filtros = {
  tier: "",
  hotel: "",
  ano: ""
};

// Guarda instâncias para remover o gráfico anterior antes de redesenhá-lo.
const graficos = {};
let avisoChartIndisponivelExibido = false;

// Soma os valores de um campo numérico em uma lista de registros.
function somar(lista, campo) {
  return lista.reduce((total, registro) => total + registro[campo], 0);
}

// Evita divisões por zero e permite exibir um traço quando o resultado não existe.
function dividir(a, b) {
  if (b === 0) {
    return null;
  }

  return a / b;
}

// Soma receita e disponibilidade por ano/mês e calcula o RevPAR mensal.
function agruparRevparPorMes(mensal) {
  const nomesMeses = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez"
  ];

  const grupos = mensal.reduce(function (resultado, registro) {
    const chave = `${registro.ano}-${registro.mes}`;

    if (!resultado[chave]) {
      resultado[chave] = {
        ano: registro.ano,
        mes: registro.mes,
        receitaQuartos: 0,
        disponiveis: 0
      };
    }

    resultado[chave].receitaQuartos += registro.receita_quartos;
    resultado[chave].disponiveis += registro.disponiveis;
    return resultado;
  }, {});

  return Object.values(grupos)
    .sort(function (grupoA, grupoB) {
      return grupoA.ano - grupoB.ano || grupoA.mes - grupoB.mes;
    })
    .map(function (grupo) {
      return {
        rotulo: `${nomesMeses[grupo.mes - 1]}/${String(grupo.ano).slice(-2)}`,
        revpar: dividir(grupo.receitaQuartos, grupo.disponiveis)
      };
    });
}

// Destrói a instância existente, se houver, antes de desenhar outra.
function desenhar(idCanvas, configuracao) {
  if (graficos[idCanvas]) {
    graficos[idCanvas].destroy();
    delete graficos[idCanvas];
  }

  if (typeof Chart === "undefined") {
    if (!avisoChartIndisponivelExibido) {
      console.warn("Chart.js não está disponível; os gráficos não serão exibidos.");
      avisoChartIndisponivelExibido = true;
    }
    return;
  }

  const canvas = document.getElementById(idCanvas);

  if (!canvas) {
    console.error(`Não foi encontrado o canvas com id "${idCanvas}".`);
    return;
  }

  graficos[idCanvas] = new Chart(canvas, configuracao);
}

// Desenha o RevPAR mensal calculado para os registros do filtro atual.
function desenharGraficoRevpar(mensal) {
  const dadosMensais = agruparRevparPorMes(mensal);

  desenhar("grafico-revpar", {
    type: "line",
    data: {
      labels: dadosMensais.map(function (registro) {
        return registro.rotulo;
      }),
      datasets: [{
        label: "RevPAR",
        data: dadosMensais.map(function (registro) {
          return registro.revpar;
        }),
        borderColor: "#135d66",
        backgroundColor: "#135d66",
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: {
          title: {
            display: true,
            text: "Mês/ano"
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (valor) {
              return `US$ ${formatadorNumero.format(valor)}`;
            }
          },
          title: {
            display: true,
            text: "RevPAR (US$ por quarto disponível)"
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function (contexto) {
              return `RevPAR: US$ ${formatadorNumero.format(contexto.raw)}`;
            }
          }
        }
      }
    }
  });
}

// Agrupa o RGI por hotel e calcula a média ponderada do recorte atual.
function agruparRgiPorHotel(hoteis, mensal) {
  const totaisPorHotel = mensal.reduce(function (resultado, registro) {
    if (!resultado[registro.hotel]) {
      resultado[registro.hotel] = {
        somaRgi: 0,
        quantidadeRgi: 0
      };
    }

    resultado[registro.hotel].somaRgi += registro.soma_rgi;
    resultado[registro.hotel].quantidadeRgi += registro.n_rgi;
    return resultado;
  }, {});

  return hoteis
    .map(function (hotel) {
      const totais = totaisPorHotel[hotel.id];
      const rgi = totais
        ? dividir(totais.somaRgi, totais.quantidadeRgi)
        : null;

      return { nome: hotel.nome, rgi: rgi };
    })
    .filter(function (hotel) {
      return hotel.rgi !== null;
    })
    .sort(function (hotelA, hotelB) {
      return hotelB.rgi - hotelA.rgi;
    });
}

// Desenha o RGI por hotel, destacando acima ou abaixo do índice 100.
function desenharGraficoRgi(hoteis, mensal) {
  const dadosRgi = agruparRgiPorHotel(hoteis, mensal);

  desenhar("grafico-rgi", {
    type: "bar",
    data: {
      labels: dadosRgi.map(function (hotel) {
        return hotel.nome;
      }),
      datasets: [{
        label: "RGI médio",
        data: dadosRgi.map(function (hotel) {
          return hotel.rgi;
        }),
        backgroundColor: dadosRgi.map(function (hotel) {
          return hotel.rgi >= 100 ? "#198754" : "#dc3545";
        })
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: {
          beginAtZero: true,
          title: {
            display: true,
            text: "RGI (índice; 100 = paridade)"
          }
        },
        y: {
          title: {
            display: true,
            text: "Hotel"
          }
        }
      }
    }
  });
}

// Agrupa quantidades por ação e resultado e calcula percentuais por ação.
function agruparResultadosDecisoes(decisoes) {
  const acoes = [
    { valor: "raise", rotulo: "Aumentar" },
    { valor: "hold", rotulo: "Manter" },
    { valor: "lower", rotulo: "Reduzir" }
  ];
  const resultados = [
    { valor: "better", rotulo: "Melhor", cor: "#198754" },
    { valor: "in line", rotulo: "Igual", cor: "#d7a84b" },
    { valor: "worse", rotulo: "Pior", cor: "#dc3545" }
  ];

  const totais = decisoes.reduce(function (grupos, registro) {
    if (!grupos[registro.acao]) {
      grupos[registro.acao] = {
        total: 0,
        better: 0,
        "in line": 0,
        worse: 0
      };
    }

    grupos[registro.acao].total += registro.qtd;
    grupos[registro.acao][registro.resultado] += registro.qtd;
    return grupos;
  }, {});

  return {
    acoes: acoes.map(function (acao) {
      const total = totais[acao.valor] ? totais[acao.valor].total : 0;
      return {
        valor: acao.valor,
        rotulo: `${acao.rotulo} (n=${total})`
      };
    }),
    resultados: resultados.map(function (resultado) {
      return {
        rotulo: resultado.rotulo,
        cor: resultado.cor,
        valores: acoes.map(function (acao) {
          const grupo = totais[acao.valor];
          return grupo
            ? dividir(grupo[resultado.valor] * 100, grupo.total)
            : null;
        })
      };
    })
  };
}

// Desenha o resultado percentual de cada tipo de decisão no recorte atual.
function desenharGraficoDecisoes(decisoes) {
  const dadosDecisoes = agruparResultadosDecisoes(decisoes);

  desenhar("grafico-decisoes", {
    type: "bar",
    data: {
      labels: dadosDecisoes.acoes.map(function (acao) {
        return acao.rotulo;
      }),
      datasets: dadosDecisoes.resultados.map(function (resultado) {
        return {
          label: resultado.rotulo,
          data: resultado.valores,
          backgroundColor: resultado.cor
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: {
          stacked: true,
          title: {
            display: true,
            text: "Tipo de decisão (n de decisões)"
          }
        },
        y: {
          stacked: true,
          min: 0,
          max: 100,
          ticks: {
            callback: function (valor) {
              return `${valor}%`;
            }
          },
          title: {
            display: true,
            text: "Resultado das decisões (%)"
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function (contexto) {
              return `${contexto.dataset.label}: ${formatadorNumero.format(contexto.raw)}%`;
            }
          }
        }
      }
    }
  });
}

// Calcula a proporção de avaliações em cada nota de 1 a 5.
function agruparDistribuicaoNotas(notas) {
  const quantidadesPorNota = notas.reduce(function (resultado, registro) {
    resultado[registro.nota] = (resultado[registro.nota] || 0) + registro.qtd;
    return resultado;
  }, {});
  const totalAvaliacoes = somar(notas, "qtd");

  return [1, 2, 3, 4, 5].map(function (nota) {
    return {
      rotulo: `${nota} estrela${nota === 1 ? "" : "s"}`,
      percentual: dividir((quantidadesPorNota[nota] || 0) * 100, totalAvaliacoes)
    };
  });
}

// Desenha a distribuição percentual das notas para o recorte atual.
function desenharGraficoNotas(notas) {
  const distribuicao = agruparDistribuicaoNotas(notas);

  desenhar("grafico-notas", {
    type: "bar",
    data: {
      labels: distribuicao.map(function (registro) {
        return registro.rotulo;
      }),
      datasets: [{
        label: "Avaliações (%)",
        data: distribuicao.map(function (registro) {
          return registro.percentual;
        }),
        backgroundColor: "#135d66"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: {
          title: {
            display: true,
            text: "Nota (estrelas)"
          }
        },
        y: {
          beginAtZero: true,
          min: 0,
          max: 100,
          ticks: {
            callback: function (valor) {
              return `${valor}%`;
            }
          },
          title: {
            display: true,
            text: "Avaliações (%)"
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function (contexto) {
              return `${contexto.dataset.label}: ${formatadorNumero.format(contexto.raw)}%`;
            }
          }
        }
      }
    }
  });
}

// Calcula os indicadores agregados para todos os registros recebidos.
function calcularIndicadores(mensal, notas) {
  const receitaQuartos = somar(mensal, "receita_quartos");
  const quartosVendidos = somar(mensal, "vendidos");
  const quartosDisponiveis = somar(mensal, "disponiveis");
  const quantidadeNotas = somar(notas, "qtd");

  const somaNotasPonderadas = notas.reduce(
    (total, registro) => total + registro.nota * registro.qtd,
    0
  );

  const ocupacaoSemPercentual = dividir(quartosVendidos, quartosDisponiveis);

  return {
    receita: mensal.length === 0
      ? null
      : receitaQuartos + somar(mensal, "receita_extra"),
    ocupacao: ocupacaoSemPercentual === null
      ? null
      : ocupacaoSemPercentual * 100,
    adr: dividir(receitaQuartos, quartosVendidos),
    revpar: dividir(receitaQuartos, quartosDisponiveis),
    rgi: dividir(somar(mensal, "soma_rgi"), somar(mensal, "n_rgi")),
    nota: dividir(somaNotasPonderadas, quantidadeNotas)
  };
}

// Escreve um valor formatado no parágrafo dentro do cartão indicado.
function atualizarIndicador(id, valor, sufixo = "", formatador = formatadorNumero) {
  const cartao = document.getElementById(id);

  if (!cartao) {
    console.error(`Não foi encontrado o cartão de KPI com id "${id}".`);
    return;
  }

  const elementoValor = cartao.querySelector("p");

  if (!elementoValor) {
    console.error(`O cartão de KPI "${id}" não contém um elemento <p>.`);
    return;
  }

  elementoValor.textContent = valor === null
    ? "—"
    : `${formatador.format(valor)}${sufixo}`;
}

// Exibe uma mensagem de erro na área de estado vazio do painel.
function mostrarErro(mensagem) {
  const elementoMensagem = document.getElementById("mensagem-vazio");

  if (!elementoMensagem) {
    console.error(mensagem);
    console.error('Não foi encontrado o elemento com id "mensagem-vazio".');
    return;
  }

  elementoMensagem.textContent = mensagem;
  elementoMensagem.hidden = false;
  console.error(mensagem);
}

// Preenche um seletor com uma opção padrão e as opções recebidas.
function preencherSeletor(seletor, textoPadrao, opcoes) {
  seletor.replaceChildren();

  const opcaoPadrao = document.createElement("option");
  opcaoPadrao.value = "";
  opcaoPadrao.textContent = textoPadrao;
  seletor.appendChild(opcaoPadrao);

  opcoes.forEach(function (opcao) {
    const elementoOpcao = document.createElement("option");
    elementoOpcao.value = opcao.valor;
    elementoOpcao.textContent = opcao.texto;
    seletor.appendChild(elementoOpcao);
  });
}

// Monta os filtros a partir dos hotéis e anos presentes nos dados.
function preencherFiltros() {
  const seletorTier = document.getElementById("filtro-tier");
  const seletorHotel = document.getElementById("filtro-hotel");
  const seletorAno = document.getElementById("filtro-ano");

  const tiers = Array.from(new Set(DADOS.hoteis.map(function (hotel) {
    return hotel.tier;
  }))).sort();

  preencherSeletor(
    seletorTier,
    "Todos os tiers",
    tiers.map(function (tier) {
      return {
        valor: tier,
        texto: tier.charAt(0).toUpperCase() + tier.slice(1)
      };
    })
  );

  preencherSeletor(
    seletorHotel,
    "Todos os hotéis",
    DADOS.hoteis.map(function (hotel) {
      return { valor: hotel.id, texto: hotel.nome };
    })
  );

  const anos = Array.from(new Set(
    DADOS.mensal.concat(DADOS.notas, DADOS.decisoes).map(function (registro) {
      return registro.ano;
    })
  )).sort(function (anoA, anoB) {
    return anoA - anoB;
  });

  preencherSeletor(
    seletorAno,
    "Todos os anos",
    anos.map(function (ano) {
      return { valor: String(ano), texto: String(ano) };
    })
  );
}

// Filtra hotéis e registros pelos filtros selecionados.
function obterSelecao() {
  const hoteisSelecionados = DADOS.hoteis.filter(function (hotel) {
    const correspondeTier = filtros.tier === "" || hotel.tier === filtros.tier;
    const correspondeHotel = filtros.hotel === "" || hotel.id === filtros.hotel;
    return correspondeTier && correspondeHotel;
  });

  const idsHoteis = hoteisSelecionados.map(function (hotel) {
    return hotel.id;
  });

  function correspondeSelecao(registro) {
    const correspondeHotel = idsHoteis.includes(registro.hotel);
    const correspondeAno = filtros.ano === "" || registro.ano === Number(filtros.ano);
    return correspondeHotel && correspondeAno;
  }

  return {
    hoteis: hoteisSelecionados,
    mensal: DADOS.mensal.filter(correspondeSelecao),
    notas: DADOS.notas.filter(correspondeSelecao),
    decisoes: DADOS.decisoes.filter(correspondeSelecao)
  };
}

// Recalcula os seis KPIs com os registros do recorte atual.
function atualizarIndicadores(mensal, notas) {
  const indicadores = calcularIndicadores(mensal, notas);

  atualizarIndicador("kpi-receita", indicadores.receita, "", formatadorMoeda);
  atualizarIndicador("kpi-ocupacao", indicadores.ocupacao, "%");
  atualizarIndicador("kpi-adr", indicadores.adr, "", formatadorMoeda);
  atualizarIndicador("kpi-revpar", indicadores.revpar, "", formatadorMoeda);
  atualizarIndicador("kpi-rgi", indicadores.rgi);
  atualizarIndicador("kpi-nota", indicadores.nota);
}

// Inclui no cabeçalho a coluna que a tabela precisa para mostrar a receita.
function incluirColunaReceitaTabela() {
  const linhaCabecalho = document.querySelector("table thead tr");

  if (!linhaCabecalho) {
    console.error("Não foi encontrada a linha de cabeçalho da tabela.");
    return;
  }

  const cabecalhos = Array.from(linhaCabecalho.cells);
  const colunaJaExiste = cabecalhos.some(function (celula) {
    return celula.textContent.trim().startsWith("Receita total");
  });

  if (colunaJaExiste) {
    return;
  }

  const colunaReceita = document.createElement("th");
  colunaReceita.scope = "col";
  colunaReceita.textContent = "Receita total (US$)";

  const colunaNota = cabecalhos.find(function (celula) {
    return celula.textContent.trim() === "Nota média";
  });

  linhaCabecalho.insertBefore(colunaReceita, colunaNota || null);
}

// Escapa textos do dataset antes de inseri-los no HTML da tabela.
function escaparHtml(texto) {
  const entidades = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  };

  return String(texto).replace(/[&<>"']/g, function (caractere) {
    return entidades[caractere];
  });
}

// Formata valores calculados ou mostra um traço quando não há resultado.
function formatarValorTabela(valor, sufixo = "", formatador = formatadorNumero) {
  return valor === null
    ? "—"
    : `${formatador.format(valor)}${sufixo}`;
}

// Calcula e ordena os indicadores de cada hotel para preencher as linhas.
function atualizarTabela(hoteis, mensal, notas) {
  const corpoTabela = document.getElementById("corpo-tabela");

  if (!corpoTabela) {
    console.error('Não foi encontrado o elemento com id "corpo-tabela".');
    return;
  }

  const linhas = hoteis.map(function (hotel) {
    const mensalHotel = mensal.filter(function (registro) {
      return registro.hotel === hotel.id;
    });
    const notasHotel = notas.filter(function (registro) {
      return registro.hotel === hotel.id;
    });

    return {
      hotel: hotel,
      indicadores: calcularIndicadores(mensalHotel, notasHotel)
    };
  }).sort(function (linhaA, linhaB) {
    const receitaA = linhaA.indicadores.receita;
    const receitaB = linhaB.indicadores.receita;

    if (receitaA === null && receitaB === null) {
      return 0;
    }
    if (receitaA === null) {
      return 1;
    }
    if (receitaB === null) {
      return -1;
    }
    return receitaB - receitaA;
  });

  corpoTabela.innerHTML = linhas.map(function (linha) {
    const hotel = linha.hotel;
    const indicadores = linha.indicadores;
    const tier = hotel.tier.charAt(0).toUpperCase() + hotel.tier.slice(1);

    return `
      <tr>
        <td>${escaparHtml(hotel.nome)}</td>
        <td>${escaparHtml(tier)}</td>
        <td>${formatarValorTabela(indicadores.ocupacao, "%")}</td>
        <td>${formatarValorTabela(indicadores.adr, "", formatadorMoeda)}</td>
        <td>${formatarValorTabela(indicadores.revpar, "", formatadorMoeda)}</td>
        <td>${formatarValorTabela(indicadores.rgi)}</td>
        <td>${formatarValorTabela(indicadores.receita, "", formatadorMoeda)}</td>
        <td>${formatarValorTabela(indicadores.nota)}</td>
      </tr>
    `;
  }).join("");
}

// Mostra o painel filtrado ou a mensagem quando não há hotéis ou registros.
function atualizarPainel() {
  const selecao = obterSelecao();
  const elementoMensagem = document.getElementById("mensagem-vazio");
  const secoesPainel = document.querySelectorAll("main > section");
  const possuiRegistros = selecao.mensal.length > 0
    || selecao.notas.length > 0
    || selecao.decisoes.length > 0;
  const possuiDados = selecao.hoteis.length > 0 && possuiRegistros;

  if (!possuiDados) {
    elementoMensagem.textContent = "Sem dados para os filtros selecionados.";
    elementoMensagem.hidden = false;
    atualizarTabela([], [], []);
    secoesPainel.forEach(function (secao) {
      secao.hidden = true;
    });
    Object.keys(graficos).forEach(function (idCanvas) {
      graficos[idCanvas].destroy();
      delete graficos[idCanvas];
    });
    return;
  }

  elementoMensagem.hidden = true;
  secoesPainel.forEach(function (secao) {
    secao.hidden = false;
  });

  atualizarIndicadores(selecao.mensal, selecao.notas);
  atualizarTabela(selecao.hoteis, selecao.mensal, selecao.notas);
  desenharGraficoRevpar(selecao.mensal);
  desenharGraficoRgi(selecao.hoteis, selecao.mensal);
  desenharGraficoDecisoes(selecao.decisoes);
  desenharGraficoNotas(selecao.notas);
}

// Aguarda a estrutura HTML estar disponível antes de consultar ou atualizar elementos.
document.addEventListener("DOMContentLoaded", function () {
  if (typeof DADOS === "undefined" || DADOS === null || typeof DADOS !== "object") {
    mostrarErro("Erro: os dados não foram carregados. Verifique o arquivo dados.js.");
    return;
  }

  if (
    !Array.isArray(DADOS.hoteis)
    || !Array.isArray(DADOS.mensal)
    || !Array.isArray(DADOS.notas)
    || !Array.isArray(DADOS.decisoes)
  ) {
    mostrarErro("Erro: os dados dos hotéis, indicadores ou decisões estão ausentes ou inválidos.");
    return;
  }

  incluirColunaReceitaTabela();
  preencherFiltros();

  const seletorTier = document.getElementById("filtro-tier");
  const seletorHotel = document.getElementById("filtro-hotel");
  const seletorAno = document.getElementById("filtro-ano");
  const botaoLimpar = document.getElementById("limpar-filtros");

  function lerFiltros() {
    filtros.tier = seletorTier.value;
    filtros.hotel = seletorHotel.value;
    filtros.ano = seletorAno.value;
  }

  [seletorTier, seletorHotel, seletorAno].forEach(function (seletor) {
    seletor.addEventListener("change", function () {
      lerFiltros();
      atualizarPainel();
    });
  });

  botaoLimpar.addEventListener("click", function () {
    seletorTier.value = "";
    seletorHotel.value = "";
    seletorAno.value = "";
    lerFiltros();
    atualizarPainel();
  });

  atualizarPainel();
});
