const express = require('express');
const Alexa = require('ask-sdk-core');
const { ExpressAdapter } = require('ask-sdk-express-adapter');

const app = express();

// 1. Handler de abertura ("Alexa, abrir [nome da skill]")
const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    const speakOutput = 'Hello wolrd!';
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt('Pode dizer oi para testar.')
      .getResponse();
  }
};

// 2. Handler padrão para o HelloWorldIntent (já vem criado na skill Custom)
const HelloWorldIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'HelloWorldIntent';
  },
  handle(handlerInput) {
    const speakOutput = 'Recebi seu comando perfeitamente no servidor Node!';
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .getResponse();
  }
};

// 3. Handler obrigatório de erro
const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(`Erro na skill: ${error.message}`);
    return handlerInput.responseBuilder
      .speak('Desculpe, ocorreu um erro ao processar seu pedido.')
      .getResponse();
  }
};

// Monta a skill e o adaptador Express (valida assinatura e timestamp automaticamente)
const skill = Alexa.SkillBuilders.custom()
  .addRequestHandlers(LaunchRequestHandler, HelloWorldIntentHandler)
  .addErrorHandlers(ErrorHandler)
  .create();

const adapter = new ExpressAdapter(skill, true, true);

// Rota POST exigida pela Alexa (NÃO coloque express.json() antes desta rota)
app.post('/', adapter.getRequestHandlers());

// Rota GET simples apenas para você acordar/testar o servidor no navegador
app.get('/', (req, res) => {
  res.send('Servidor Alexa online!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
