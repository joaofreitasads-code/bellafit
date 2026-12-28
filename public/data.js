// Edite aqui o conteúdo do app. Para usar um vídeo real, preencha "video" com o caminho de um .mp4.
const AULAS = [
  {t:'Glúteos e Pernas (Passo a Passo)', nome:['GLÚTEOS E','PERNAS'], d:'18:32', video:'', ex:['Agachamento livre 4x12','Afundo alternado 3x10','Elevação pélvica 4x15','Stiff 3x12','Abdução com elástico 3x20']},
  {t:'Superior (Braços, Costas e Ombros)', nome:['BRAÇOS E','COSTAS'], d:'16:47', video:'', ex:['Flexão com joelhos 3x10','Remada curvada 3x12','Desenvolvimento 3x12','Rosca direta 3x12','Tríceps no banco 3x10']},
  {t:'Abdômen e Core', nome:['ABDÔMEN E','CORE'], d:'14:20', video:'', ex:['Prancha 3x30s','Abdominal curto 3x20','Bicicleta 3x16','Elevação de pernas 3x12','Ponte 3x15']},
  {t:'Cardio Queima Gordura', nome:['CARDIO','QUEIMA'], d:'15:05', video:'', ex:['Polichinelo 4x30s','Corrida parada 4x30s','Mountain climber 3x20','Burpee adaptado 3x8','Skater 3x20']},
  {t:'Corpo Todo (Treino Completo)', nome:['CORPO','TODO'], d:'20:11', video:'', ex:['Agachamento com press 3x12','Remada unilateral 3x12','Afundo com rosca 3x10','Prancha com toque 3x16','Polichinelo 3x30s']}
];
const PLANOS = [
  ['Definição Feminina','8 semanas','Iniciante','4 treinos por semana com foco em tônus e definição.'],
  ['Glúteos em Foco','6 semanas','Intermediário','3 treinos de inferiores e 1 de superiores por semana.'],
  ['Emagrecimento','12 semanas','Todos os níveis','Força e cardio combinados, 5 dias por semana.']
];
const RECEITAS = [
  ['r1','Panqueca de Aveia com Morango','280 kcal',['1 banana','1 ovo','3 col. de aveia','Morangos'],'Amasse a banana, misture o ovo e a aveia. Doure dos dois lados e cubra com morangos.'],
  ['r2','Omelete de Ervas','230 kcal',['2 ovos','Cebolinha e manjericão','Queijo branco','Sal e pimenta'],'Bata os ovos, junte as ervas e leve à frigideira. Recheie com o queijo e dobre.'],
  ['r3','Smoothie de Frutas Vermelhas','190 kcal',['1 pote de iogurte natural','1 xíc. de frutas vermelhas','1 col. de chia'],'Bata tudo no liquidificador e sirva gelado.']
];
const CARDAPIO = [['Café da manhã','Panqueca de aveia, frutas e café sem açúcar'],['Lanche','Iogurte natural com chia'],['Almoço','Frango grelhado, arroz integral, salada verde e tomate'],['Lanche da tarde','Smoothie de frutas vermelhas'],['Jantar','Omelete de ervas com legumes']];
const BONUS = [['Lista de compras fit',['Ovos, frango, peixe','Aveia, arroz integral, batata-doce','Folhas, tomate, frutas','Iogurte natural, chia, azeite']],['Aquecimento de 5 minutos',['1 min de marcha','1 min de rotação de braços','1 min de agachamento leve','1 min de polichinelo','1 min de mobilidade de quadril']],['Alongamento pós-treino',['Quadríceps 30s cada','Posterior 30s cada','Glúteos 30s cada','Peito e ombros 30s']]];
