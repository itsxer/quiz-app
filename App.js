import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useState } from 'react';
import { Button, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const Stack = createStackNavigator();

/*
CORRECT ANSWERS:
0 → MC → 1
1 → MA → [0,2]
2 → TF → 1
3 → MC → 2
4 → MA → [0,1]
*/
const QUESTIONS = [
  {
    prompt: "Where is UCF Main Campus Located?",
    type: "multiple-choice",
    choices: ["Miami", "Orlando", "Tampa", "Tallahassee"],
    correct: 1
  },
  {
    prompt: "Select the even numbers:",
    type: "multiple-answer",
    choices: ["2", "7", "4", "3"],
    correct: [0, 2]
  },
  {
    prompt: "The Earth is round.",
    type: "true-false",
    choices: ["False", "True"],
    correct: 1
  },
  {
    prompt: "How many days are there in a week?",
    type: "multiple-choice",
    choices: ["5", "6", "7", "8"],
    correct: 2
  },
  {
    prompt: "Select all primary colors:",
    type: "multiple-answer",
    choices: ["Red", "Blue", "Black", "White"],
    correct: [0, 1]
  }
];

// ================= QUESTION SCREEN =================
function Question({ route, navigation }) {
  const { index, answers } = route.params;
  const question = QUESTIONS[index];

  const [selectedIndex, setSelectedIndex] = useState(
    question.type === "multiple-answer" ? [] : -1
  );

  const handleSelect = (i) => {
    if (question.type === "multiple-answer") {
      if (selectedIndex.includes(i)) {
        setSelectedIndex(selectedIndex.filter(x => x !== i));
      } else {
        setSelectedIndex([...selectedIndex, i]);
      }
    } else {
      setSelectedIndex(i);
    }
  };

  const handleNext = () => {
    const newAnswers = [...answers];
    newAnswers[index] = selectedIndex;

    if (index + 1 < QUESTIONS.length) {
      navigation.replace("Question", {
        index: index + 1,
        answers: newAnswers
      });
    } else {
      navigation.replace("Summary", {
        answers: newAnswers
      });
    }
  };

  const disableNext =
    question.type === "multiple-answer"
      ? selectedIndex.length === 0
      : selectedIndex === -1;

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
      <Text style={{ fontSize: 18, marginBottom: 20 }}>
        {question.prompt}
      </Text>

      {/* ================= CHECKBOX OPTIONS ================= */}
      {question.choices.map((choice, i) => {
        const isSelected =
          question.type === "multiple-answer"
            ? selectedIndex.includes(i)
            : selectedIndex === i;

        return (
          <TouchableOpacity
            key={i}
            onPress={() => handleSelect(i)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 12,
              marginVertical: 5,
              borderWidth: 1,
              borderRadius: 8
            }}
          >
            <Text style={{ marginRight: 10, fontSize: 16 }}>
              {isSelected ? "☑" : "☐"}
            </Text>

            <Text style={{ fontSize: 16 }}>{choice}</Text>
          </TouchableOpacity>
        );
      })}

      <View style={{ marginTop: 20 }}>
        <Button
          title="Next Question"
          testID="next-question"
          onPress={handleNext}
          disabled={disableNext}
        />
      </View>
    </View>
  );
}

// ================= SUMMARY SCREEN =================
function Summary({ route }) {
  const { answers } = route.params;

  let score = 0;

  const results = QUESTIONS.map((q, i) => {
    const userAnswer = answers[i];

    let correct = false;

    if (q.type === "multiple-answer") {
      correct =
        Array.isArray(userAnswer) &&
        userAnswer.length === q.correct.length &&
        userAnswer.every(v => q.correct.includes(v));
    } else {
      correct = userAnswer === q.correct;
    }

    if (correct) score++;

    return { ...q, userAnswer, correct };
  });

  return (
    <ScrollView style={{ padding: 20 }}>
      <Text testID="total" style={{ fontSize: 22, marginBottom: 20 }}>
        Score: {score} / {QUESTIONS.length}
      </Text>

      {results.map((q, i) => (
        <View key={i} style={{ marginBottom: 25 }}>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
            {q.prompt}
          </Text>

          {q.choices.map((choice, idx) => {
            const isCorrect =
              q.correct === idx ||
              (Array.isArray(q.correct) && q.correct.includes(idx));

            const isSelected = Array.isArray(q.userAnswer)
              ? q.userAnswer.includes(idx)
              : q.userAnswer === idx;

            return (
              <Text
                key={idx}
                style={{
                  fontWeight: isCorrect ? 'bold' : 'normal',
                  textDecorationLine:
                    isSelected && !isCorrect ? 'line-through' : 'none',
                  marginLeft: 10
                }}
              >
                {choice}
              </Text>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

// ================= APP =================
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerBackVisible: false }}>
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{ index: 0, answers: [] }}
        />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}