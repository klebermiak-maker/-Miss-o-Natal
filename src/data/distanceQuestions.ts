import type { LiveLegDistanceInfo, ResolvedMatoGrossoRoute } from '../game/matoGrossoRouteContext';
import type { BNCCQuestion, GradeLevel } from '../types/game';

function formatHoursAndMinutes(totalMinutes: number): string {
  const safe = Math.max(15, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} minutos`;
  if (m === 0) return h === 1 ? '1 hora' : `${h} horas`;
  return `${h === 1 ? '1 hora' : `${h} horas`} e ${m} min`;
}

function buildUniqueOptions(
  correctValue: string,
  distractors: string[],
  seed: number,
): { options: [string, string, string, string]; correctIndex: number } {
  const pool: string[] = [correctValue];
  for (const d of distractors) {
    if (d && !pool.includes(d) && pool.length < 4) {
      pool.push(d);
    }
  }
  while (pool.length < 4) {
    pool.push(`${pool.length * 15} km`);
  }
  const arr = pool.slice(0, 4);
  // Deterministic shuffle based on seed so options aren't always index 0
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  const correctIndex = arr.indexOf(correctValue);
  return {
    options: [arr[0], arr[1], arr[2], arr[3]],
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

/**
 * Dynamically builds closed-ended BNCC Math questions involving real BR-163
 * distances and travel-time estimation for 3º, 4º, and 5º ano students before
 * releasing a gift delivery. Uses live Google Routes API distances whenever loaded.
 */
export function buildBR163DistanceQuestion(
  grade: GradeLevel,
  legInfo: LiveLegDistanceInfo,
  routeData: ResolvedMatoGrossoRoute | null,
  usedIds: Set<string>,
): BNCCQuestion | null {
  if (grade < 3) return null;

  const { fromCityName, toCityName, totalLegKm, traveledKm, remainingKm } = legInfo;
  const safeTotal = Math.max(30, totalLegKm);
  // Ensure clean, realistic progress numbers for mental/written math
  const cleanTraveled = Math.max(
    10,
    Math.min(safeTotal - 10, Math.round((traveledKm > 8 ? traveledKm : safeTotal * 0.35) / 5) * 5),
  );
  const cleanRemaining = Math.max(5, safeTotal - cleanTraveled);
  const seed = safeTotal + cleanTraveled + grade * 13;

  const candidates: BNCCQuestion[] = [];

  if (grade === 3) {
    // 1. Subtração da distância restante pela BR-163
    const q1Id = `dist_g3_sub_${legInfo.fromCityId}_${safeTotal}`;
    const q1Correct = `${cleanRemaining} km`;
    const q1Built = buildUniqueOptions(
      q1Correct,
      [
        `${cleanRemaining + 10} km`,
        `${Math.max(5, cleanRemaining - 10)} km`,
        `${safeTotal + cleanTraveled} km`,
      ],
      seed + 1,
    );
    candidates.push({
      id: q1Id,
      grade: 3,
      subject: 'matematica',
      bnccCode: 'EF03MA06',
      bnccSkill: 'Resolver problemas de adição e subtração com medidas de distância em quilômetros',
      contextCity: fromCityName,
      prompt: `Olhe o Painel de Bordo da BR-163: o trecho real de ${fromCityName} até ${toCityName} mede ${safeTotal} km. O trenó já percorreu ${cleanTraveled} km. Quantos quilômetros ainda faltam para chegar a ${toCityName}?`,
      options: q1Built.options,
      correctIndex: q1Built.correctIndex,
      hint: `Para descobrir o que falta percorrer, faça a subtração: distância total (${safeTotal} km) menos o que já foi percorrido (${cleanTraveled} km).`,
      explanation: `${safeTotal} − ${cleanTraveled} = ${cleanRemaining} km restantes pela BR-163 até ${toCityName}.`,
      format: 'multiple_choice',
    });

    // 2. Estimativa arredondada para a dezena mais próxima
    const roundedTen = Math.round(safeTotal / 10) * 10;
    const q2Id = `dist_g3_est_${legInfo.fromCityId}_${safeTotal}`;
    const q2Built = buildUniqueOptions(
      `${roundedTen} km`,
      [
        `${roundedTen + 20} km`,
        `${Math.max(10, roundedTen - 20)} km`,
        `${roundedTen + 50} km`,
      ],
      seed + 2,
    );
    candidates.push({
      id: q2Id,
      grade: 3,
      subject: 'matematica',
      bnccCode: 'EF03MA01',
      bnccSkill: 'Ler, comparar e estimar números naturais usando arredondamento na ordem das dezenas',
      contextCity: fromCityName,
      prompt: `Antes de entregar o presente, faça uma estimativa de rota: a distância real pela BR-163 entre ${fromCityName} e ${toCityName} é de ${safeTotal} km. Arredondando para a dezena exata mais próxima, qual é a melhor estimativa?`,
      options: q2Built.options,
      correctIndex: q2Built.correctIndex,
      hint: `Observe o último algarismo de ${safeTotal}: se for 5 ou maior, arredondamos para cima; se for menor que 5, arredondamos para baixo.`,
      explanation: `Arredondando ${safeTotal} km para a dezena mais próxima, obtemos ${roundedTen} km.`,
      format: 'multiple_choice',
    });

    // 3. Completar lacuna com soma de distâncias (banco de números selecionável)
    const extraKm = 20;
    const sumKm = safeTotal + extraKm;
    const q3Id = `dist_g3_fill_${legInfo.fromCityId}_${safeTotal}`;
    candidates.push({
      id: q3Id,
      grade: 3,
      subject: 'matematica',
      bnccCode: 'EF03MA06',
      bnccSkill: 'Compor medidas de distância em problemas de deslocamento',
      contextCity: fromCityName,
      prompt: `Complete a anotação do Painel de Bordo escolhendo o número correto no banco abaixo:`,
      options: [`${sumKm}`, `${safeTotal - extraKm}`, `${sumKm + 10}`, `${safeTotal}`],
      correctIndex: 0,
      hint: `Some a distância do trecho (${safeTotal} km) com o desvio natalino (+${extraKm} km).`,
      explanation: `${safeTotal} km + ${extraKm} km = ${sumKm} km no total.`,
      format: 'fill_blank',
      fillBlank: {
        segments: [
          `Se o trecho de ${fromCityName} a ${toCityName} tem ${safeTotal} km e o trenó voa mais ${extraKm} km para visitar fazendas vizinhas, ele percorre `,
          ' km no total.',
        ],
        answers: [`${sumKm}`],
        bank: [
          `${sumKm}`,
          `${Math.max(10, safeTotal - extraKm)}`,
          `${sumKm + 10}`,
          `${sumKm + 20}`,
        ],
      },
    });
  } else if (grade === 4) {
    // 1. Estimativa de tempo de viagem a 60 km/h (ou 80 km/h)
    const speedKmh = 60;
    const estHours = Math.max(1, Math.round(safeTotal / speedKmh));
    const exactMultiKm = estHours * speedKmh;
    const q1Id = `dist_g4_time_${legInfo.fromCityId}_${exactMultiKm}`;
    const q1Correct = estHours === 1 ? '1 hora' : `${estHours} horas`;
    const q1Built = buildUniqueOptions(
      q1Correct,
      [
        `${estHours + 1} horas`,
        `${estHours + 2} horas`,
        estHours > 1 ? `${estHours - 1} ${estHours - 1 === 1 ? 'hora' : 'horas'}` : '3 horas e meia',
      ],
      seed + 3,
    );
    candidates.push({
      id: q1Id,
      grade: 4,
      subject: 'matematica',
      bnccCode: 'EF04MA22',
      bnccSkill: 'Ler e estimar medidas de tempo e duração em problemas de viagem',
      contextCity: fromCityName,
      prompt: `A rota pela BR-163 entre ${fromCityName} e ${toCityName} tem aproximadamente ${exactMultiKm} km. Se um caminhão de presentes viajar a uma velocidade constante de ${speedKmh} km por hora, quantas horas levará para completar esse trecho?`,
      options: q1Built.options,
      correctIndex: q1Built.correctIndex,
      hint: `A cada 1 hora o veículo percorre ${speedKmh} km. Divida ${exactMultiKm} por ${speedKmh} para encontrar o total de horas!`,
      explanation: `${exactMultiKm} km ÷ ${speedKmh} km/h = ${q1Correct} de viagem pela BR-163.`,
      format: 'multiple_choice',
    });

    // 2. Metade (1/2) da distância real pela BR-163
    const evenKm = safeTotal % 2 === 0 ? safeTotal : safeTotal + 1;
    const halfKm = evenKm / 2;
    const q2Id = `dist_g4_half_${legInfo.fromCityId}_${evenKm}`;
    const q2Built = buildUniqueOptions(
      `${halfKm} km`,
      [`${halfKm + 10} km`, `${Math.max(5, halfKm - 10)} km`, `${evenKm * 2} km`],
      seed + 4,
    );
    candidates.push({
      id: q2Id,
      grade: 4,
      subject: 'matematica',
      bnccCode: 'EF04MA09',
      bnccSkill: 'Reconhecer e calcular frações unitárias (1/2) aplicadas a medidas de comprimento',
      contextCity: fromCityName,
      prompt: `No Painel de Bordo, o trecho entre ${fromCityName} e ${toCityName} mede cerca de ${evenKm} km. Quando o trenó completar exatamente metade (1/2) dessa distância pela BR-163, quantos quilômetros ele terá percorrido?`,
      options: q2Built.options,
      correctIndex: q2Built.correctIndex,
      hint: `Calcular a metade (1/2) de um número é o mesmo que dividir esse número por 2.`,
      explanation: `A metade de ${evenKm} km é ${evenKm} ÷ 2 = ${halfKm} km.`,
      format: 'multiple_choice',
    });

    // 3. Ida e volta pela BR-163 (multiplicação por 2)
    const roundTrip = safeTotal * 2;
    const q3Id = `dist_g4_round_${legInfo.fromCityId}_${safeTotal}`;
    candidates.push({
      id: q3Id,
      grade: 4,
      subject: 'matematica',
      bnccCode: 'EF04MA06',
      bnccSkill: 'Resolver problemas envolvendo multiplicação aplicada a distâncias rodoviárias',
      contextCity: fromCityName,
      prompt: `Complete o cálculo do Painel de Bordo para uma viagem de ida e volta pela BR-163:`,
      options: [`${roundTrip}`, `${safeTotal + 20}`, `${roundTrip + 20}`, `${Math.round(safeTotal / 2)}`],
      correctIndex: 0,
      hint: `Ida e volta significa percorrer a mesma distância (${safeTotal} km) duas vezes: ${safeTotal} × 2.`,
      explanation: `${safeTotal} km na ida + ${safeTotal} km na volta = ${roundTrip} km ao todo.`,
      format: 'fill_blank',
      fillBlank: {
        segments: [
          `A distância real entre ${fromCityName} e ${toCityName} pela BR-163 é de ${safeTotal} km. Uma viagem de ida e volta percorre `,
          ' km.',
        ],
        answers: [`${roundTrip}`],
        bank: [
          `${roundTrip}`,
          `${safeTotal + 20}`,
          `${roundTrip + 20}`,
          `${Math.max(10, roundTrip - 20)}`,
        ],
      },
    });
  } else {
    // 5º ANO
    // 1. Tempo de viagem em horas e minutos a 80 km/h (arredondado para múltiplos de 20 km -> 15 min)
    const speedKmh = 80;
    const alignedKm = Math.max(40, Math.round(safeTotal / 20) * 20);
    const totalMinutes = Math.round((alignedKm / speedKmh) * 60);
    const q1Correct = formatHoursAndMinutes(totalMinutes);
    const q1Id = `dist_g5_time_${legInfo.fromCityId}_${alignedKm}`;
    const q1Built = buildUniqueOptions(
      q1Correct,
      [
        formatHoursAndMinutes(totalMinutes + 30),
        formatHoursAndMinutes(Math.max(30, totalMinutes - 30)),
        formatHoursAndMinutes(totalMinutes + 60),
      ],
      seed + 5,
    );
    candidates.push({
      id: q1Id,
      grade: 5,
      subject: 'matematica',
      bnccCode: 'EF05MA19',
      bnccSkill: 'Resolver problemas envolvendo medidas de comprimento e tempo com horas e minutos',
      contextCity: fromCityName,
      prompt: `O Painel de Bordo indica cerca de ${alignedKm} km pela BR-163 entre ${fromCityName} e ${toCityName}. Mantendo velocidade constante de ${speedKmh} km/h (ou seja, 20 km a cada 15 minutos), quanto tempo levará essa viagem?`,
      options: q1Built.options,
      correctIndex: q1Built.correctIndex,
      hint: `A 80 km/h, cada 80 km equivale a 1 hora (60 min) e cada 20 km equivale a 15 minutos.`,
      explanation: `Dividindo ${alignedKm} km por ${speedKmh} km/h obtemos exatamente ${q1Correct}.`,
      format: 'multiple_choice',
    });

    // 2. Porcentagem (25%) da rota pela BR-163
    const mult4Km = Math.max(40, Math.round(safeTotal / 4) * 4);
    const quarterKm = mult4Km / 4;
    const q2Id = `dist_g5_pct_${legInfo.fromCityId}_${mult4Km}`;
    const q2Built = buildUniqueOptions(
      `${quarterKm} km`,
      [`${quarterKm * 2} km`, `${quarterKm + 10} km`, `${Math.max(5, quarterKm - 8)} km`],
      seed + 6,
    );
    candidates.push({
      id: q2Id,
      grade: 5,
      subject: 'matematica',
      bnccCode: 'EF05MA06',
      bnccSkill: 'Associar 25% à quarta parte (1/4) em situações reais de distância',
      contextCity: fromCityName,
      prompt: `O trajeto real pela BR-163 entre ${fromCityName} e ${toCityName} tem aproximadamente ${mult4Km} km. Quando o Painel de Bordo marca 25% do percurso concluído, quantos quilômetros o trenó já voou?`,
      options: q2Built.options,
      correctIndex: q2Built.correctIndex,
      hint: `25% representa exatamente um quarto (1/4) do total. Divida ${mult4Km} por 4!`,
      explanation: `25% de ${mult4Km} km = ${mult4Km} ÷ 4 = ${quarterKm} km.`,
      format: 'multiple_choice',
    });

    // 3. Conversão de quilômetros para metros no Painel de Bordo
    const sampleRemKm = Math.max(12, remainingKm > 5 ? remainingKm : cleanRemaining);
    const meters = sampleRemKm * 1000;
    const formattedMeters = meters.toLocaleString('pt-BR');
    const q3Id = `dist_g5_meters_${legInfo.fromCityId}_${sampleRemKm}`;
    const q3Built = buildUniqueOptions(
      `${formattedMeters} metros`,
      [
        `${(sampleRemKm * 100).toLocaleString('pt-BR')} metros`,
        `${(sampleRemKm * 10).toLocaleString('pt-BR')} metros`,
        `${(sampleRemKm * 10000).toLocaleString('pt-BR')} metros`,
      ],
      seed + 7,
    );
    candidates.push({
      id: q3Id,
      grade: 5,
      subject: 'matematica',
      bnccCode: 'EF05MA19',
      bnccSkill: 'Converter unidades de medida de comprimento (quilômetros para metros)',
      contextCity: fromCityName,
      prompt: `O Painel de Bordo mostra que ainda faltam ${sampleRemKm} km pela BR-163 até ${toCityName}. Sabendo que 1 km equivale a 1.000 metros, qual é essa distância em metros?`,
      options: q3Built.options,
      correctIndex: q3Built.correctIndex,
      hint: `Para transformar quilômetros (km) em metros (m), multiplicamos o número por 1.000.`,
      explanation: `${sampleRemKm} km × 1.000 = ${formattedMeters} metros.`,
      format: 'multiple_choice',
    });

    // 4. Verdadeiro ou Falso envolvendo rota total Itaúba -> Cuiabá
    if (routeData && routeData.distanceMeters > 0) {
      const totalRouteKm = Math.round(routeData.distanceMeters / 1000);
      const q4Id = `dist_g5_tf_${legInfo.fromCityId}_${totalRouteKm}`;
      const claimedHours = Math.round(totalRouteKm / 100);
      const isAccurate = Math.abs(totalRouteKm - claimedHours * 100) <= 60;
      candidates.push({
        id: q4Id,
        grade: 5,
        subject: 'matematica',
        bnccCode: 'EF05MA08',
        bnccSkill: 'Avaliar estimativas de quociente em problemas envolvendo velocidade média e distância',
        contextCity: fromCityName,
        prompt: `Analise a afirmação sobre a rota real Itaúba → Cuiabá (~${totalRouteKm} km):`,
        options: ['Verdadeiro', 'Falso', 'Indeterminado', 'Nenhuma'],
        correctIndex: isAccurate ? 0 : 1,
        hint: `Se um veículo percorre 100 km a cada 1 hora, em ${claimedHours} horas ele percorre ${claimedHours * 100} km.`,
        explanation: `A 100 km/h, ${claimedHours} horas correspondem a ${claimedHours * 100} km — muito próximo dos ${totalRouteKm} km reais da rota.`,
        format: 'true_false',
        trueFalse: {
          statement: `Se o trenó voasse em velocidade constante de 100 km/h por toda a rota de cerca de ${totalRouteKm} km entre Itaúba e Cuiabá, a viagem levaria aproximadamente ${claimedHours} horas.`,
          isTrue: isAccurate,
        },
      });
    }
  }

  const unused = candidates.filter((q) => !usedIds.has(q.id));
  if (unused.length === 0) return null;
  return unused[0];
}
