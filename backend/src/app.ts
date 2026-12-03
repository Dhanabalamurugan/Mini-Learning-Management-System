import express, { Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { typeDefs, resolvers } from "./graphql/index.js";
import { buildContext, GraphQLContext } from "./graphql/context.js";

export const createApp = async (): Promise<Express> => {
  const app = express();

  app.use(
    cors({
      origin: ["http://localhost:5173", "https://apollographql.com"],
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());

  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
  });

  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: buildContext,
    })
  );

  return app;
};
