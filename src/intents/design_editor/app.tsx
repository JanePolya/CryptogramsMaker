import React from "react";
import { 
  Button, Rows, Title, TextInput, FormField, 
  Columns, Select, MultilineInput 
} from "@canva/app-ui-kit";
import { addNativeElement } from "@canva/design";

export function App() {
  const [inputLines, setInputLines] = React.useState<string>("");
  const [manualReveal, setManualReveal] = React.useState<string>("");
  const [keyType, setKeyType] = React.useState<string>("numbers");
  const [difficulty, setDifficulty] = React.useState<string>("0.15");

  const generateCryptogramOnCanvas = async () => {
    // 1. Подготовка данных
    const lines = inputLines.toUpperCase().split('\n').filter(l => l.trim() !== "").slice(0, 6);
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    
    let keys: string[] = [];
    if (keyType === "numbers") {
      keys = Array.from({ length: 26 }, (_, i) => (i + 1).toString()).sort(() => Math.random() - 0.5);
    } else {
      keys = [...alphabet].sort(() => Math.random() - 0.5);
    }

    const fullMapping: Record<string, string> = {};
    alphabet.forEach((char, i) => {
      fullMapping[char] = keys[i] ?? ""; 
    });

    const uniqueLetters = Array.from(new Set(lines.join('').replace(/[^A-Z]/g, '')));
    const autoRevealCount = Math.ceil(uniqueLetters.length * parseFloat(difficulty));
    const autoRevealed = [...uniqueLetters].sort(() => Math.random() - 0.5).slice(0, autoRevealCount);
    const manualRevealed = manualReveal.toUpperCase().replace(/[^A-Z]/g, '').split('');
    const revealedSet = new Set([...autoRevealed, ...manualRevealed]);

    // Хелпер для создания структуры ячейки
    const createCellData = (text: string) => ({
      type: "string",
      value: text
    });

    // 2. Функция создания Таблицы-Шифратора (Legend)
    const createLegendTable = async () => {
      const parts = [alphabet.slice(0, 13), alphabet.slice(13, 26)];
      const tableRows = [];

      for (const part of parts) {
        // Строка букв
        tableRows.push({
          cells: part.map(char => createCellData(char))
        });
        // Строка ключей
        tableRows.push({
          cells: part.map(char => {
            const val = (revealedSet.has(char) ? fullMapping[char] : ".") ?? ".";
            return createCellData(val);
          })
        });
      }

      await addNativeElement({
        type: "table" as any,
        rows: tableRows,
      } as any);
    };

    // 3. Функция создания Таблиц-Фраз
    const createPhraseTable = async (phrase: string) => {
      const words = phrase.match(/\S+\s*/g) || [];
      const tableRows: any[] = [];
      let currentTopRow: any[] = [];
      let currentBottomRow: any[] = [];

      words.forEach((word) => {
        const chars = word.split("");
        if (currentTopRow.length + chars.length > 13) {
          // Заполняем до 13 если нужно
          while(currentTopRow.length < 13) {
            currentTopRow.push(createCellData(""));
            currentBottomRow.push(createCellData(""));
          }
          tableRows.push({ cells: currentTopRow }, { cells: currentBottomRow });
          currentTopRow = [];
          currentBottomRow = [];
        }

        chars.forEach((char) => {
          const isLetter = /[A-Z]/.test(char);
          const isRevealed = revealedSet.has(char);
          
          currentTopRow.push(createCellData(isRevealed ? char : ""));
          const keyVal = isLetter ? (fullMapping[char] ?? "") : char;
          currentBottomRow.push(createCellData(keyVal));
        });
      });

      if (currentTopRow.length > 0) {
        while(currentTopRow.length < 13) {
          currentTopRow.push(createCellData(""));
          currentBottomRow.push(createCellData(""));
        }
        tableRows.push({ cells: currentTopRow }, { cells: currentBottomRow });
      }

      await addNativeElement({
        type: "table" as any,
        rows: tableRows,
      } as any);
    };

    // Запуск процесса
    await createLegendTable();
    for (const phrase of lines) {
      await createPhraseTable(phrase);
    }
  };

  return (
    <Rows spacing="3u">
      <Title>Cryptogram Pro</Title>
      
      <FormField 
        label="Фразы (макс 6):" 
        control={(p) => <MultilineInput {...p} value={inputLines} onChange={setInputLines} />} 
      />

      <Columns spacing="2u">
        <FormField 
          label="Ключи:" 
          control={(p) => (
            <Select 
              {...p} 
              options={[{value:"numbers", label:"Цифры"}, {value:"letters", label:"Буквы"}]} 
              value={keyType} 
              onChange={v => setKeyType(v ?? "numbers")} 
            />
          )} 
        />
        <FormField 
          label="Подсказки:" 
          control={(p) => (
            <Select 
              {...p} 
              options={[{value:"0.30", label:"30%"}, {value:"0.15", label:"15%"}, {value:"0.05", label:"5%"}]} 
              value={difficulty} 
              onChange={v => setDifficulty(v ?? "0.15")} 
            />
          )} 
        />
      </Columns>

      <FormField 
        label="Открыть буквы:" 
        control={(p) => <TextInput {...p} value={manualReveal} onChange={setManualReveal} />} 
      />

      <Button variant="primary" onClick={generateCryptogramOnCanvas} stretch disabled={!inputLines}>
        Создать таблицы
      </Button>
    </Rows>
  );
}