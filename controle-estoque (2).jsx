import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, TrendingDown, MapPin, AlertTriangle, BarChart3, Plus, Search, Filter, Download, FileText } from 'lucide-react';

export default function ControleEstoque() {
  // Estados para cada aba
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inventario, setInventario] = useState([]);
  const [entradas, setEntradas] = useState([]);
  const [saidas, setSaidas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Carregar dados do localStorage
  useEffect(() => {
    const savedInventario = localStorage.getItem('inventario');
    const savedEntradas = localStorage.getItem('entradas');
    const savedSaidas = localStorage.getItem('saidas');
    
    if (savedInventario) setInventario(JSON.parse(savedInventario));
    if (savedEntradas) setEntradas(JSON.parse(savedEntradas));
    if (savedSaidas) setSaidas(JSON.parse(savedSaidas));
  }, []);

  // Salvar automaticamente
  useEffect(() => {
    localStorage.setItem('inventario', JSON.stringify(inventario));
  }, [inventario]);

  useEffect(() => {
    localStorage.setItem('entradas', JSON.stringify(entradas));
  }, [entradas]);

  useEffect(() => {
    localStorage.setItem('saidas', JSON.stringify(saidas));
  }, [saidas]);

  // Funções para adicionar itens
  const addItem = (tipo) => {
    if (tipo === 'inventario') {
      const novoItem = {
        id: Date.now(),
        codigo: '',
        descricao: '',
        categoria: '',
        unidade: 'UN',
        localizacao: '',
        qtInicial: 0,
        qtAtual: 0,
        estoqueMinimo: 0,
        situacao: 'Normal',
        observacoes: ''
      };
      setInventario([...inventario, novoItem]);
    } else if (tipo === 'entrada') {
      const novaEntrada = {
        id: Date.now(),
        data: new Date().toISOString().split('T')[0],
        codigoMaterial: '',
        descricao: '',
        notaFiscal: '',
        notaEmpenho: '',
        quantidade: 0,
        fornecedor: '',
        responsavel: ''
      };
      setEntradas([...entradas, novaEntrada]);
    } else if (tipo === 'saida') {
      const novaSaida = {
        id: Date.now(),
        data: new Date().toISOString().split('T')[0],
        codigoMaterial: '',
        descricao: '',
        quantidade: 0,
        setor: '',
        responsavel: '',
        documento: '',
        observacoes: '',
        autorizador: ''
      };
      setSaidas([...saidas, novaSaida]);
    }
  };

  // Atualizar item
  const updateItem = (tipo, id, campo, valor) => {
    if (tipo === 'inventario') {
      setInventario(inventario.map(item => 
        item.id === id ? { ...item, [campo]: valor } : item
      ));
    } else if (tipo === 'entrada') {
      setEntradas(entradas.map(item => 
        item.id === id ? { ...item, [campo]: valor } : item
      ));
    } else if (tipo === 'saida') {
      setSaidas(saidas.map(item => 
        item.id === id ? { ...item, [campo]: valor } : item
      ));
    }
  };

  // Deletar item
  const deleteItem = (tipo, id) => {
    if (tipo === 'inventario') {
      setInventario(inventario.filter(item => item.id !== id));
    } else if (tipo === 'entrada') {
      setEntradas(entradas.filter(item => item.id !== id));
    } else if (tipo === 'saida') {
      setSaidas(saidas.filter(item => item.id !== id));
    }
  };

  // Buscar item no inventário por código ou descrição
  const buscarItemInventario = (termo) => {
    if (!termo) return null;
    return inventario.find(i => 
      i.codigo?.toLowerCase() === termo.toLowerCase() || 
      i.descricao?.toLowerCase() === termo.toLowerCase()
    );
  };

  // Preencher dados automaticamente ao digitar código/descrição
  const autoPreencherEntrada = (id, campo, valor) => {
    updateItem('entrada', id, campo, valor);
    
    if (campo === 'codigoMaterial' || campo === 'descricao') {
      const item = buscarItemInventario(valor);
      if (item) {
        updateItem('entrada', id, 'codigoMaterial', item.codigo);
        updateItem('entrada', id, 'descricao', item.descricao);
      }
    }
  };

  const autoPreencherSaida = (id, campo, valor) => {
    updateItem('saida', id, campo, valor);
    
    if (campo === 'codigoMaterial' || campo === 'descricao') {
      const item = buscarItemInventario(valor);
      if (item) {
        updateItem('saida', id, 'codigoMaterial', item.codigo);
        updateItem('saida', id, 'descricao', item.descricao);
      }
    }
  };

  // Processar entrada (aumenta estoque)
  const processarEntrada = (entrada) => {
    const item = inventario.find(i => i.codigo === entrada.codigoMaterial);
    if (!item) {
      alert('❌ Item não encontrado no inventário! Verifique o código.');
      return;
    }
    
    if (!entrada.quantidade || entrada.quantidade <= 0) {
      alert('❌ Quantidade inválida!');
      return;
    }

    const novaQtd = Number(item.qtAtual) + Number(entrada.quantidade);
    updateItem('inventario', item.id, 'qtAtual', novaQtd);
    
    // Atualizar situação
    if (novaQtd > item.estoqueMinimo * 1.5) {
      updateItem('inventario', item.id, 'situacao', 'Normal');
    } else if (novaQtd > item.estoqueMinimo) {
      updateItem('inventario', item.id, 'situacao', 'Baixo');
    }
    
    alert(`✅ Entrada processada!\n${item.descricao}\nEstoque anterior: ${item.qtAtual}\nNovo estoque: ${novaQtd}`);
  };

  // Processar saída (diminui estoque)
  const processarSaida = (saida) => {
    const item = inventario.find(i => i.codigo === saida.codigoMaterial);
    if (!item) {
      alert('❌ Item não encontrado no inventário! Verifique o código.');
      return;
    }
    
    if (!saida.quantidade || saida.quantidade <= 0) {
      alert('❌ Quantidade inválida!');
      return;
    }

    if (Number(saida.quantidade) > Number(item.qtAtual)) {
      if (!confirm(`⚠️ ATENÇÃO: A quantidade de saída (${saida.quantidade}) é maior que o estoque atual (${item.qtAtual}).\n\nDeseja continuar mesmo assim?`)) {
        return;
      }
    }

    const novaQtd = Number(item.qtAtual) - Number(saida.quantidade);
    updateItem('inventario', item.id, 'qtAtual', novaQtd);
    
    // Atualizar situação
    if (novaQtd <= 0) {
      updateItem('inventario', item.id, 'situacao', 'Esgotado');
    } else if (novaQtd <= item.estoqueMinimo) {
      updateItem('inventario', item.id, 'situacao', 'Crítico');
    } else if (novaQtd <= item.estoqueMinimo * 1.5) {
      updateItem('inventario', item.id, 'situacao', 'Baixo');
    } else {
      updateItem('inventario', item.id, 'situacao', 'Normal');
    }
    
    alert(`✅ Saída processada!\n${item.descricao}\nEstoque anterior: ${item.qtAtual}\nNovo estoque: ${novaQtd}`);
  };

  // Calcular estatísticas
  const totalItens = inventario.length;
  const itensCriticos = inventario.filter(i => i.qtAtual <= i.estoqueMinimo).length;
  const totalEntradas = entradas.reduce((sum, e) => sum + Number(e.quantidade || 0), 0);
  const totalSaidas = saidas.reduce((sum, s) => sum + Number(s.quantidade || 0), 0);
  const valorEstoque = inventario.reduce((sum, i) => sum + Number(i.qtAtual || 0), 0);

  // Exportar para XML
  const exportarXML = () => {
    const data = new Date().toLocaleDateString('pt-BR');
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<ControleEstoque>\n';
    xml += `  <DataRelatorio>${data}</DataRelatorio>\n`;
    xml += '  <Estatisticas>\n';
    xml += `    <TotalItens>${totalItens}</TotalItens>\n`;
    xml += `    <ItensCriticos>${itensCriticos}</ItensCriticos>\n`;
    xml += `    <TotalEntradas>${totalEntradas}</TotalEntradas>\n`;
    xml += `    <TotalSaidas>${totalSaidas}</TotalSaidas>\n`;
    xml += '  </Estatisticas>\n';
    
    xml += '  <Inventario>\n';
    inventario.forEach(item => {
      xml += '    <Item>\n';
      xml += `      <Codigo>${item.codigo || ''}</Codigo>\n`;
      xml += `      <Descricao>${item.descricao || ''}</Descricao>\n`;
      xml += `      <Categoria>${item.categoria || ''}</Categoria>\n`;
      xml += `      <Unidade>${item.unidade || ''}</Unidade>\n`;
      xml += `      <Localizacao>${item.localizacao || ''}</Localizacao>\n`;
      xml += `      <QuantidadeInicial>${item.qtInicial || 0}</QuantidadeInicial>\n`;
      xml += `      <QuantidadeAtual>${item.qtAtual || 0}</QuantidadeAtual>\n`;
      xml += `      <EstoqueMinimo>${item.estoqueMinimo || 0}</EstoqueMinimo>\n`;
      xml += `      <Situacao>${
        item.qtAtual <= 0 ? 'Esgotado' :
        item.qtAtual <= item.estoqueMinimo ? 'Crítico' :
        item.qtAtual <= item.estoqueMinimo * 1.5 ? 'Baixo' : 'Normal'
      }</Situacao>\n`;
      xml += `      <Observacoes>${item.observacoes || ''}</Observacoes>\n`;
      xml += '    </Item>\n';
    });
    xml += '  </Inventario>\n';
    
    xml += '  <Entradas>\n';
    entradas.forEach(entrada => {
      xml += '    <Entrada>\n';
      xml += `      <Data>${entrada.data || ''}</Data>\n`;
      xml += `      <CodigoMaterial>${entrada.codigoMaterial || ''}</CodigoMaterial>\n`;
      xml += `      <Descricao>${entrada.descricao || ''}</Descricao>\n`;
      xml += `      <NotaFiscal>${entrada.notaFiscal || ''}</NotaFiscal>\n`;
      xml += `      <NotaEmpenho>${entrada.notaEmpenho || ''}</NotaEmpenho>\n`;
      xml += `      <Quantidade>${entrada.quantidade || 0}</Quantidade>\n`;
      xml += `      <Fornecedor>${entrada.fornecedor || ''}</Fornecedor>\n`;
      xml += `      <Responsavel>${entrada.responsavel || ''}</Responsavel>\n`;
      xml += '    </Entrada>\n';
    });
    xml += '  </Entradas>\n';
    
    xml += '  <Saidas>\n';
    saidas.forEach(saida => {
      xml += '    <Saida>\n';
      xml += `      <Data>${saida.data || ''}</Data>\n`;
      xml += `      <CodigoMaterial>${saida.codigoMaterial || ''}</CodigoMaterial>\n`;
      xml += `      <Descricao>${saida.descricao || ''}</Descricao>\n`;
      xml += `      <Quantidade>${saida.quantidade || 0}</Quantidade>\n`;
      xml += `      <Setor>${saida.setor || ''}</Setor>\n`;
      xml += `      <Responsavel>${saida.responsavel || ''}</Responsavel>\n`;
      xml += `      <Documento>${saida.documento || ''}</Documento>\n`;
      xml += `      <Observacoes>${saida.observacoes || ''}</Observacoes>\n`;
      xml += `      <Autorizador>${saida.autorizador || ''}</Autorizador>\n`;
      xml += '    </Saida>\n';
    });
    xml += '  </Saidas>\n';
    
    xml += '</ControleEstoque>';
    
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-estoque-${new Date().toISOString().split('T')[0]}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Exportar para PDF
  const exportarPDF = async () => {
    try {
      // Carregar jsPDF
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      document.head.appendChild(script);
      
      await new Promise((resolve) => {
        script.onload = resolve;
      });
      
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      
      const data = new Date().toLocaleDateString('pt-BR');
      let y = 20;
      
      // Título
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Relatorio de Controle de Estoque', 105, y, { align: 'center' });
      
      y += 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Data: ${data}`, 105, y, { align: 'center' });
      
      y += 15;
      
      // Estatísticas
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Estatisticas Gerais', 20, y);
      y += 10;
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Total de Itens: ${totalItens}`, 20, y);
      y += 7;
      doc.text(`Itens Criticos: ${itensCriticos}`, 20, y);
      y += 7;
      doc.text(`Total de Entradas: ${totalEntradas}`, 20, y);
      y += 7;
      doc.text(`Total de Saidas: ${totalSaidas}`, 20, y);
      y += 7;
      doc.text(`Quantidade Total em Estoque: ${valorEstoque}`, 20, y);
      
      y += 15;
      
      // Itens Críticos
      if (itensCriticos > 0) {
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Itens Criticos', 20, y);
        y += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        inventario
          .filter(i => i.qtAtual <= i.estoqueMinimo)
          .forEach(item => {
            if (y > 270) {
              doc.addPage();
              y = 20;
            }
            
            doc.setFont('helvetica', 'bold');
            const codigo = item.codigo || 'S/C';
            const descricao = item.descricao || 'Sem descricao';
            doc.text(`${codigo} - ${descricao}`, 20, y);
            y += 6;
            doc.setFont('helvetica', 'normal');
            const status = item.qtAtual <= 0 ? 'ESGOTADO' :
                          item.qtAtual <= item.estoqueMinimo ? 'CRITICO' : 'BAIXO';
            doc.text(`   Estoque: ${item.qtAtual} ${item.unidade} | Minimo: ${item.estoqueMinimo} | Status: ${status}`, 20, y);
            y += 8;
          });
        
        y += 5;
      }
      
      // Inventário Completo
      doc.addPage();
      y = 20;
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Inventario Completo', 20, y);
      y += 10;
      
      doc.setFontSize(9);
      inventario.forEach(item => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        
        doc.setFont('helvetica', 'bold');
        const codigo = item.codigo || 'S/C';
        const descricao = item.descricao || 'Sem descricao';
        doc.text(`${codigo} - ${descricao}`, 20, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        const categoria = item.categoria || 'N/A';
        const localizacao = item.localizacao || 'N/A';
        doc.text(`   Categoria: ${categoria} | Localizacao: ${localizacao}`, 20, y);
        y += 5;
        doc.text(`   Quantidade: ${item.qtAtual} ${item.unidade} | Minimo: ${item.estoqueMinimo}`, 20, y);
        y += 7;
      });
      
      // Últimas Entradas
      if (entradas.length > 0) {
        doc.addPage();
        y = 20;
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Ultimas Entradas', 20, y);
        y += 10;
        
        doc.setFontSize(9);
        entradas.slice(-10).reverse().forEach(entrada => {
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
          
          doc.setFont('helvetica', 'bold');
          const descricao = entrada.descricao || 'Sem descricao';
          doc.text(`${entrada.data} - ${descricao}`, 20, y);
          y += 5;
          doc.setFont('helvetica', 'normal');
          const fornecedor = entrada.fornecedor || 'N/A';
          doc.text(`   Codigo: ${entrada.codigoMaterial} | Qtd: ${entrada.quantidade} | Fornecedor: ${fornecedor}`, 20, y);
          y += 7;
        });
      }
      
      // Últimas Saídas
      if (saidas.length > 0) {
        doc.addPage();
        y = 20;
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Ultimas Saidas', 20, y);
        y += 10;
        
        doc.setFontSize(9);
        saidas.slice(-10).reverse().forEach(saida => {
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
          
          doc.setFont('helvetica', 'bold');
          const descricao = saida.descricao || 'Sem descricao';
          doc.text(`${saida.data} - ${descricao}`, 20, y);
          y += 5;
          doc.setFont('helvetica', 'normal');
          const setor = saida.setor || 'N/A';
          doc.text(`   Codigo: ${saida.codigoMaterial} | Qtd: ${saida.quantidade} | Setor: ${setor}`, 20, y);
          y += 7;
        });
      }
      
      doc.save(`relatorio-estoque-${new Date().toISOString().split('T')[0]}.pdf`);
      alert('✅ PDF exportado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      alert('❌ Erro ao exportar PDF. Verifique o console para mais detalhes.');
    }
  };

  // Filtrar inventário
  const inventarioFiltrado = inventario.filter(item =>
    item.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-3 rounded-xl">
                <Package className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Controle de Estoque</h1>
                <p className="text-gray-600">Sistema completo de gerenciamento</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  <Download size={20} />
                  Exportar Relatório
                </button>
                
                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <button
                      onClick={() => {
                        exportarPDF();
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left"
                    >
                      <FileText className="text-red-600" size={20} />
                      <div>
                        <p className="font-semibold text-gray-800">Exportar PDF</p>
                        <p className="text-xs text-gray-600">Relatório completo</p>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        exportarXML();
                        setShowExportMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left border-t"
                    >
                      <FileText className="text-blue-600" size={20} />
                      <div>
                        <p className="font-semibold text-gray-800">Exportar XML</p>
                        <p className="text-xs text-gray-600">Dados estruturados</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => {
                  if (confirm('Deseja limpar todos os dados?')) {
                    setInventario([]);
                    setEntradas([]);
                    setSaidas([]);
                    localStorage.clear();
                  }
                }}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
              >
                Limpar Dados
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-xl mb-6">
          <div className="flex gap-2 p-2 overflow-x-auto">
            {['dashboard', 'inventario', 'entradas', 'saidas', 'localizacao'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl font-semibold transition whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Total de Itens</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{totalItens}</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-xl">
                    <Package className="text-blue-600" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Itens Críticos</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">{itensCriticos}</p>
                  </div>
                  <div className="bg-red-100 p-3 rounded-xl">
                    <AlertTriangle className="text-red-600" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Total Entradas</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">{totalEntradas}</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-xl">
                    <TrendingUp className="text-green-600" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Total Saídas</p>
                    <p className="text-3xl font-bold text-orange-600 mt-2">{totalSaidas}</p>
                  </div>
                  <div className="bg-orange-100 p-3 rounded-xl">
                    <TrendingDown className="text-orange-600" size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Alertas de Estoque Baixo */}
            {itensCriticos > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="text-red-600" />
                  Alertas de Estoque ({itensCriticos} itens)
                </h3>
                <div className="space-y-3">
                  {inventario
                    .filter(i => i.qtAtual <= i.estoqueMinimo)
                    .sort((a, b) => a.qtAtual - b.qtAtual)
                    .map(item => (
                      <div key={item.id} className={`flex items-center justify-between p-4 rounded-xl border-2 ${
                        item.qtAtual <= 0 ? 'bg-gray-900 border-gray-900' : 'bg-red-50 border-red-200'
                      }`}>
                        <div>
                          <p className={`font-semibold ${item.qtAtual <= 0 ? 'text-white' : 'text-gray-800'}`}>
                            {item.descricao || 'Sem descrição'}
                          </p>
                          <p className={`text-sm ${item.qtAtual <= 0 ? 'text-gray-300' : 'text-gray-600'}`}>
                            Código: {item.codigo} | Localização: {item.localizacao || 'Não definida'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold text-lg ${
                            item.qtAtual <= 0 ? 'text-white' : 'text-red-600'
                          }`}>
                            {item.qtAtual} {item.unidade}
                          </p>
                          <p className={`text-sm ${item.qtAtual <= 0 ? 'text-gray-300' : 'text-gray-600'}`}>
                            Mínimo: {item.estoqueMinimo}
                          </p>
                          {item.qtAtual <= 0 && (
                            <span className="inline-block mt-1 px-2 py-1 bg-white text-gray-900 text-xs font-bold rounded">
                              ESGOTADO
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Últimas Movimentações */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Últimas Entradas</h3>
                <div className="space-y-2">
                  {entradas.slice(-5).reverse().map(e => (
                    <div key={e.id} className="p-3 bg-green-50 rounded-lg">
                      <p className="font-semibold text-gray-800">{e.descricao}</p>
                      <p className="text-sm text-gray-600">{e.data} - Qtd: {e.quantidade}</p>
                    </div>
                  ))}
                  {entradas.length === 0 && (
                    <p className="text-gray-500 text-center py-4">Nenhuma entrada registrada</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Últimas Saídas</h3>
                <div className="space-y-2">
                  {saidas.slice(-5).reverse().map(s => (
                    <div key={s.id} className="p-3 bg-orange-50 rounded-lg">
                      <p className="font-semibold text-gray-800">{s.descricao}</p>
                      <p className="text-sm text-gray-600">{s.data} - Qtd: {s.quantidade}</p>
                    </div>
                  ))}
                  {saidas.length === 0 && (
                    <p className="text-gray-500 text-center py-4">Nenhuma saída registrada</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventário */}
        {activeTab === 'inventario' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Inventário</h2>
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={() => addItem('inventario')}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  <Plus size={20} />
                  Novo Item
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Código</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Descrição</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Categoria</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Unidade</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Localização</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Qt Inicial</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Qt Atual</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Estoque Mín</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Situação</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventarioFiltrado.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.codigo}
                          onChange={(e) => updateItem('inventario', item.id, 'codigo', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.descricao}
                          onChange={(e) => updateItem('inventario', item.id, 'descricao', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.categoria}
                          onChange={(e) => updateItem('inventario', item.id, 'categoria', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={item.unidade}
                          onChange={(e) => updateItem('inventario', item.id, 'unidade', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        >
                          <option>UN</option>
                          <option>CX</option>
                          <option>KG</option>
                          <option>LT</option>
                          <option>MT</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={item.localizacao}
                          onChange={(e) => updateItem('inventario', item.id, 'localizacao', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.qtInicial}
                          onChange={(e) => updateItem('inventario', item.id, 'qtInicial', e.target.value)}
                          className="w-20 px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.qtAtual}
                          onChange={(e) => updateItem('inventario', item.id, 'qtAtual', e.target.value)}
                          className="w-20 px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.estoqueMinimo}
                          onChange={(e) => updateItem('inventario', item.id, 'estoqueMinimo', e.target.value)}
                          className="w-20 px-2 py-1 border rounded focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          item.qtAtual <= 0 ? 'bg-gray-900 text-white' :
                          item.qtAtual <= item.estoqueMinimo ? 'bg-red-100 text-red-700' :
                          item.qtAtual <= item.estoqueMinimo * 1.5 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {item.qtAtual <= 0 ? 'Esgotado' :
                           item.qtAtual <= item.estoqueMinimo ? 'Crítico' :
                           item.qtAtual <= item.estoqueMinimo * 1.5 ? 'Baixo' : 'Normal'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteItem('inventario', item.id)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {inventarioFiltrado.length === 0 && (
                <div className="text-center py-12">
                  <Package className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-500">Nenhum item no inventário</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Entradas */}
        {activeTab === 'entradas' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Entradas de Material</h2>
              <button
                onClick={() => addItem('entrada')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus size={20} />
                Nova Entrada
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Data</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Cód Material</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Descrição</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Nº Nota Fiscal</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Nº Nota de Empenho</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Quantidade</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Fornecedor</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Responsável</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {entradas.map(entrada => (
                    <tr key={entrada.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={entrada.data}
                          onChange={(e) => updateItem('entrada', entrada.id, 'data', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.codigoMaterial}
                          onChange={(e) => autoPreencherEntrada(entrada.id, 'codigoMaterial', e.target.value)}
                          placeholder="Digite o código"
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                          list={`codigos-${entrada.id}`}
                        />
                        <datalist id={`codigos-${entrada.id}`}>
                          {inventario.map(item => (
                            <option key={item.id} value={item.codigo}>{item.descricao}</option>
                          ))}
                        </datalist>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.descricao}
                          onChange={(e) => autoPreencherEntrada(entrada.id, 'descricao', e.target.value)}
                          placeholder="Ou digite a descrição"
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                          list={`descricoes-${entrada.id}`}
                        />
                        <datalist id={`descricoes-${entrada.id}`}>
                          {inventario.map(item => (
                            <option key={item.id} value={item.descricao}>{item.codigo}</option>
                          ))}
                        </datalist>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.notaFiscal}
                          onChange={(e) => updateItem('entrada', entrada.id, 'notaFiscal', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.notaEmpenho}
                          onChange={(e) => updateItem('entrada', entrada.id, 'notaEmpenho', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={entrada.quantidade}
                          onChange={(e) => updateItem('entrada', entrada.id, 'quantidade', e.target.value)}
                          className="w-24 px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.fornecedor}
                          onChange={(e) => updateItem('entrada', entrada.id, 'fornecedor', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entrada.responsavel}
                          onChange={(e) => updateItem('entrada', entrada.id, 'responsavel', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-green-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              processarEntrada(entrada);
                              alert('Entrada processada! Estoque atualizado.');
                            }}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition"
                          >
                            Processar
                          </button>
                          <button
                            onClick={() => deleteItem('entrada', entrada.id)}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                          >
                            Deletar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {entradas.length === 0 && (
                <div className="text-center py-12">
                  <TrendingUp className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-500">Nenhuma entrada registrada</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Saídas */}
        {activeTab === 'saidas' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Saídas de Material</h2>
              <button
                onClick={() => addItem('saida')}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
              >
                <Plus size={20} />
                Nova Saída
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Data</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Cód Material</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Descrição</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Quantidade</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Setor/Destino</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Responsável</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Documento</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Autorizador</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {saidas.map(saida => (
                    <tr key={saida.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={saida.data}
                          onChange={(e) => updateItem('saida', saida.id, 'data', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.codigoMaterial}
                          onChange={(e) => autoPreencherSaida(saida.id, 'codigoMaterial', e.target.value)}
                          placeholder="Digite o código"
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                          list={`codigos-saida-${saida.id}`}
                        />
                        <datalist id={`codigos-saida-${saida.id}`}>
                          {inventario.map(item => (
                            <option key={item.id} value={item.codigo}>{item.descricao}</option>
                          ))}
                        </datalist>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.descricao}
                          onChange={(e) => autoPreencherSaida(saida.id, 'descricao', e.target.value)}
                          placeholder="Ou digite a descrição"
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                          list={`descricoes-saida-${saida.id}`}
                        />
                        <datalist id={`descricoes-saida-${saida.id}`}>
                          {inventario.map(item => (
                            <option key={item.id} value={item.descricao}>{item.codigo}</option>
                          ))}
                        </datalist>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <input
                            type="number"
                            value={saida.quantidade}
                            onChange={(e) => updateItem('saida', saida.id, 'quantidade', e.target.value)}
                            className="w-24 px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                          />
                          {saida.codigoMaterial && (() => {
                            const item = inventario.find(i => i.codigo === saida.codigoMaterial);
                            if (item) {
                              return (
                                <span className="absolute -top-6 left-0 text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                                  Disponível: {item.qtAtual} {item.unidade}
                                </span>
                              );
                            }
                          })()}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.setor}
                          onChange={(e) => updateItem('saida', saida.id, 'setor', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.responsavel}
                          onChange={(e) => updateItem('saida', saida.id, 'responsavel', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.documento}
                          onChange={(e) => updateItem('saida', saida.id, 'documento', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={saida.autorizador}
                          onChange={(e) => updateItem('saida', saida.id, 'autorizador', e.target.value)}
                          className="w-full px-2 py-1 border rounded focus:ring-2 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              processarSaida(saida);
                              alert('Saída processada! Estoque atualizado.');
                            }}
                            className="px-3 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition"
                          >
                            Processar
                          </button>
                          <button
                            onClick={() => deleteItem('saida', saida.id)}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                          >
                            Deletar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {saidas.length === 0 && (
                <div className="text-center py-12">
                  <TrendingDown className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-500">Nenhuma saída registrada</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Localização */}
        {activeTab === 'localizacao' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Localização de Materiais</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inventario
                .filter(item => item.localizacao)
                .map(item => (
                  <div key={item.id} className="p-4 border-2 border-indigo-200 rounded-xl hover:shadow-lg transition">
                    <div className="flex items-start gap-3">
                      <div className="bg-indigo-100 p-2 rounded-lg">
                        <MapPin className="text-indigo-600" size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800">{item.descricao}</h3>
                        <p className="text-sm text-gray-600">Código: {item.codigo}</p>
                        <p className="text-sm font-semibold text-indigo-600 mt-2">📍 {item.localizacao}</p>
                        <p className="text-sm text-gray-600 mt-1">Quantidade: {item.qtAtual} {item.unidade}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {inventario.filter(item => item.localizacao).length === 0 && (
              <div className="text-center py-12">
                <MapPin className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-500">Nenhum item com localização definida</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
