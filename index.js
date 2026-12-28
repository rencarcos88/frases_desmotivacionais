const express = require('express');
const Alexa = require('ask-sdk-core');
const { ExpressAdapter } = require('ask-sdk-express-adapter');

const app = express();

// Lista de frases desmotivacionais (fique à vontade para adicionar mais)
const FRASES = [
  'O caminho é longo, mas a derrota é certa.',
  'Nunca é tarde demais para desistir.',
  'Acredite nos seus sonhos, eles não vão se realizar mesmo.',
  'O não você já tem, agora falta buscar a humilhação.',
  'Você não pode mudar o seu passado, mas pode estragar o seu futuro.',
  'Tudo passa, nem que seja por cima de você.',
  'Se algo deu errado hoje, lembre-se que amanhã pode piorar.',
  'Não desanime com a derrota de hoje, amanhã tem mais.'
];

function sortearFrase() {
  const indice = Math.floor(Math.random() * FRASES.length);
  return FRASES[indice];
}

// 1. Ao abrir ("Alexa, abrir frases desmotivacionais")
const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    const frase = sortearFrase();
    const speakOutput = `${frase} Quer ouvir outra?`;

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt('Diga mais uma para ouvir outra frase, ou sair para encerrar.')
      .getResponse();
  }
};

// 2. Ao pedir outra frase ("mais uma", "outra frase", "sim")
const NovaFraseIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'NovaFraseIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.YesIntent');
  },
  handle(handlerInput) {
    const frase = sortearFrase();
    const speakOutput = `${frase} Quer mais uma?`;

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt('Diga mais uma ou sair.')
      .getResponse();
  }
};

// 3. Ao encerrar ("não", "parar", "sair", "cancelar")
const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.NoIntent');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Tudo bem, até a próxima decepção.')
      .getResponse();
  }
};

// 4. Handler de erro
const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(`Erro na skill: ${error.message}`);
    return handlerInput.responseBuilder
      .speak('Até nisso deu erro. Tente novamente mais tarde.')
      .getResponse();
  }
};

const skill = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    NovaFraseIntentHandler,
    CancelAndStopIntentHandler
  )
  .addErrorHandlers(ErrorHandler)
  .create();

//const adapter = new ExpressAdapter(skill, true, true);
const adapter = new ExpressAdapter(skill, false, false);

app.post('/', adapter.getRequestHandlers());

app.get('/', (req, res) => {
    console.log('> get');
  res.send('Servidor Frases Desmotivacionais online!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
